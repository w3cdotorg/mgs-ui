// Extracts component props from the React package sources with the TypeScript
// compiler API and writes src/generated/props.json for the docs props tables.
//
//   node scripts/extract-props.mjs
//
// For every capitalised value exported from packages/react/src/index.ts it
// records the props declared in OUR sources (inherited DOM attributes are
// skipped): name, type text, optional flag, default value (from destructuring
// defaults) and the JSDoc description.
import ts from 'typescript'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const pkgRoot = join(here, '../../../packages/react')
const srcRoot = join(pkgRoot, 'src')
const entry = join(srcRoot, 'index.ts')
const outFile = join(here, '../src/generated/props.json')

const program = ts.createProgram([entry], {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  jsx: ts.JsxEmit.ReactJSX,
  strict: true,
  skipLibCheck: true,
  noEmit: true,
})
const checker = program.getTypeChecker()
const entrySource = program.getSourceFile(entry)
if (!entrySource) throw new Error(`Cannot load ${entry}`)
const moduleSymbol = checker.getSymbolAtLocation(entrySource)
if (!moduleSymbol) throw new Error('index.ts has no exports')

const isOurs = (decl) => {
  const file = decl.getSourceFile().fileName.split('/').join(sep)
  return file.startsWith(srcRoot + sep) || file.startsWith(srcRoot + '/')
}
const clean = (text) => text.replace(/\s+/g, ' ').trim()

/** Find the function that implements a component (through forwardRef/memo wrappers). */
function findImplementation(node) {
  if (!node) return undefined
  if (ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node) || ts.isArrowFunction(node)) return node
  if (ts.isVariableDeclaration(node)) return findImplementation(node.initializer)
  if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression?.(node)) {
    return findImplementation(node.expression)
  }
  if (ts.isCallExpression(node)) {
    for (const arg of node.arguments) {
      const found = findImplementation(arg)
      if (found) return found
    }
  }
  return undefined
}

/** Defaults written as `{ size = 'md', 'aria-label': label = 'X' }` in the first parameter. */
function destructuredDefaults(fn) {
  const defaults = {}
  const param = fn?.parameters?.[0]
  if (!param || !ts.isObjectBindingPattern(param.name)) return defaults
  for (const el of param.name.elements) {
    if (!el.initializer || el.dotDotDotToken) continue
    const key = el.propertyName ?? el.name
    const name = ts.isStringLiteral(key) ? key.text : key.getText()
    const text = clean(el.initializer.getText())
    if (text.length <= 60) defaults[name] = text
  }
  return defaults
}

function propsTypeOf(symbol, location) {
  const type = checker.getTypeOfSymbolAtLocation(symbol, location)
  const signatures = [...type.getCallSignatures(), ...type.getConstructSignatures()]
  for (const sig of signatures) {
    const param = sig.getParameters()[0]
    if (!param) return { type: undefined, callable: true }
    return { type: checker.getTypeOfSymbolAtLocation(param, location), callable: true }
  }
  return { type: undefined, callable: false }
}

const components = {}
for (const exported of checker.getExportsOfModule(moduleSymbol)) {
  const name = exported.getName()
  if (!/^[A-Z][A-Za-z0-9]*$/.test(name)) continue
  const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported
  if (!(symbol.flags & ts.SymbolFlags.Value)) continue
  const decl = symbol.valueDeclaration ?? symbol.declarations?.[0]
  if (!decl || !isOurs(decl)) continue

  const { type: propsType, callable } = propsTypeOf(symbol, decl)
  if (!callable) continue // constants such as MGS_THEMES

  // `const DrawerTrigger = DialogTrigger`: follow the alias to find defaults.
  let implDecl = decl
  if (ts.isVariableDeclaration(decl) && decl.initializer && ts.isIdentifier(decl.initializer)) {
    const target = checker.getSymbolAtLocation(decl.initializer)
    implDecl = target?.valueDeclaration ?? decl
  }
  const defaults = destructuredDefaults(findImplementation(implDecl))

  const props = []
  if (propsType) {
    for (const prop of checker.getPropertiesOfType(checker.getApparentType(propsType))) {
      const propDecl = prop.declarations?.find(isOurs)
      if (!propDecl) continue // inherited DOM / React attribute
      const tags = prop.getJsDocTags(checker)
      if (tags.some((t) => t.name === 'internal')) continue
      const description = clean(ts.displayPartsToString(prop.getDocumentationComment(checker)))
      if (description.startsWith('@internal')) continue
      const propName = prop.getName()
      if (propName === 'ref' || propName === 'key') continue
      let typeText =
        (ts.isPropertySignature(propDecl) || ts.isPropertyDeclaration(propDecl)) && propDecl.type
          ? propDecl.type.getText()
          : checker.typeToString(
              checker.getTypeOfSymbolAtLocation(prop, propDecl),
              undefined,
              ts.TypeFormatFlags.NoTruncation,
            )
      typeText = clean(typeText)
      const defaultTag = tags.find((t) => t.name === 'default' || t.name === 'defaultValue')
      props.push({
        name: propName,
        type: typeText,
        optional: Boolean(prop.flags & ts.SymbolFlags.Optional),
        default: defaults[propName] ?? (defaultTag ? clean(ts.displayPartsToString(defaultTag.text)) : undefined),
        description: description || undefined,
      })
    }
  }
  props.sort((a, b) => Number(a.optional) - Number(b.optional) || a.name.localeCompare(b.name))

  components[name] = {
    file: relative(srcRoot, decl.getSourceFile().fileName).split(sep).join('/'),
    description: clean(ts.displayPartsToString(symbol.getDocumentationComment(checker))) || undefined,
    props,
  }
}

const sorted = Object.fromEntries(Object.entries(components).sort(([a], [b]) => a.localeCompare(b)))
mkdirSync(dirname(outFile), { recursive: true })
writeFileSync(outFile, JSON.stringify({ components: sorted }, null, 1) + '\n')
const total = Object.values(sorted).reduce((n, c) => n + c.props.length, 0)
console.log(`[extract-props] ${Object.keys(sorted).length} components, ${total} props -> src/generated/props.json`)

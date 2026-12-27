import { registerHooks } from 'node:module';

const ASSET_EXT_RE = /\.(webp|png|jpe?g|svg|gif|css)$/i;

registerHooks({
  load(url, context, nextLoad) {
    if (ASSET_EXT_RE.test(url)) {
      return {
        format: 'module',
        shortCircuit: true,
        source: 'export default "";',
      };
    }
    const result = nextLoad(url, context);
    if (
      url.endsWith('.ts') &&
      typeof result.source === 'string' &&
      result.source.includes('import.meta.glob')
    ) {
      return {
        ...result,
        source: result.source.replaceAll('import.meta.glob', '(() => ({}))'),
      };
    }
    if (
      url.endsWith('.ts') &&
      result.source instanceof Uint8Array
    ) {
      const text = Buffer.from(result.source).toString('utf8');
      if (text.includes('import.meta.glob')) {
        return {
          ...result,
          source: text.replaceAll('import.meta.glob', '(() => ({}))'),
        };
      }
    }
    return result;
  },
});

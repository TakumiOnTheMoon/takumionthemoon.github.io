import { describe, it, expect } from 'vitest';
import { isSoftwareRenderer, shouldLiveRepaint } from '@lib/glass';

describe('isSoftwareRenderer', () => {
  it('detects SwiftShader', () => {
    expect(
      isSoftwareRenderer(
        'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (LLVM 10.0.0) (0x0000C0DE)), SwiftShader driver)',
      ),
    ).toBe(true);
  });

  it('detects llvmpipe / software / basic render', () => {
    expect(isSoftwareRenderer('llvmpipe (LLVM 15.0.0, 256 bits)')).toBe(true);
    expect(isSoftwareRenderer('Software Rasterizer')).toBe(true);
    expect(isSoftwareRenderer('Microsoft Basic Render Driver')).toBe(true);
  });

  it('does not flag hardware renderers', () => {
    expect(
      isSoftwareRenderer('ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)'),
    ).toBe(false);
    expect(isSoftwareRenderer('Apple GPU')).toBe(false);
    expect(isSoftwareRenderer('Mali-G78')).toBe(false);
  });

  it('treats missing renderer string as not software', () => {
    expect(isSoftwareRenderer(null)).toBe(false);
    expect(isSoftwareRenderer(undefined)).toBe(false);
    expect(isSoftwareRenderer('')).toBe(false);
  });
});

describe('shouldLiveRepaint', () => {
  it('enables live repaint on normal hardware', () => {
    expect(shouldLiveRepaint({ reducedMotion: false, softwareRenderer: false })).toBe(true);
  });

  it('disables live repaint under reduced motion', () => {
    expect(shouldLiveRepaint({ reducedMotion: true, softwareRenderer: false })).toBe(false);
  });

  it('disables live repaint on software renderers (battery / CPU)', () => {
    expect(shouldLiveRepaint({ reducedMotion: false, softwareRenderer: true })).toBe(false);
  });

  it('stays off when both apply', () => {
    expect(shouldLiveRepaint({ reducedMotion: true, softwareRenderer: true })).toBe(false);
  });
});

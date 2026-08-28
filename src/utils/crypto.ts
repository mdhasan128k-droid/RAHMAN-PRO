export function sha256Hex(str: string): string {
  function rightRotate(val: number, count: number): number {
    return (val >>> count) | (val << (32 - count));
  }

  const words: number[] = [];
  const len = str.length;
  for (let i = 0; i < len * 8; i += 8) {
    words[i >> 5] |= (str.charCodeAt(i / 8) & 255) << (24 - (i % 32));
  }

  const wordCount = (((len + 8) >> 6) + 1) * 16;
  const blocks = new Array(wordCount).fill(0);
  for (let i = 0; i < words.length; i++) {
    blocks[i] = words[i];
  }
  blocks[len >> 2] |= 128 << (24 - (len % 4) * 8);
  blocks[wordCount - 1] = len * 8;

  const H = [
    1779033703, 3144134277, 1013904242, 2773480762,
    1359893119, 2600822924, 528734635, 1541459225
  ];

  const K = [
    1116352408, 1899447441, 3049323471, 3921009573, 961987163, 1508970993, 2453635748, 2870763221,
    3624381080, 310598401, 607225278, 1426881987, 1925078388, 2162078206, 2614888103, 3248222580,
    3835390401, 4022224774, 264347078, 604807628, 770255983, 1249150122, 1555081692, 1996064986,
    2554220882, 2821834349, 2952996808, 3210313671, 3336571891, 3584528711, 113926993, 338241895,
    666307205, 773529912, 1294757372, 1396182291, 1695183700, 1986661051, 2177026350, 2456956037,
    2730485921, 2820302411, 3259730800, 3345764771, 3516065817, 3600352804, 4094571909, 275423344,
    430227734, 506948616, 659060556, 883997877, 958139571, 1322822218, 1537002063, 1747873779,
    1955562222, 2024104815, 2227730452, 2361852424, 2428436474, 2756734187, 3204031479, 3329325298
  ];

  const W = new Array(64);
  for (let i = 0; i < wordCount; i += 16) {
    for (let j = 0; j < 16; j++) {
      W[j] = blocks[i + j];
    }
    for (let j = 16; j < 64; j++) {
      const s0 = rightRotate(W[j - 15], 7) ^ rightRotate(W[j - 15], 18) ^ (W[j - 15] >>> 3);
      const s1 = rightRotate(W[j - 2], 17) ^ rightRotate(W[j - 2], 19) ^ (W[j - 2] >>> 10);
      W[j] = (W[j - 16] + s0 + W[j - 7] + s1) | 0;
    }

    let [a, b, c, d, e, f, g, h] = H;
    for (let j = 0; j < 64; j++) {
      const S1 = rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[j] + W[j]) | 0;
      const S0 = rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) | 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) | 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) | 0;
    }

    H[0] = (H[0] + a) | 0;
    H[1] = (H[1] + b) | 0;
    H[2] = (H[2] + c) | 0;
    H[3] = (H[3] + d) | 0;
    H[4] = (H[4] + e) | 0;
    H[5] = (H[5] + f) | 0;
    H[6] = (H[6] + g) | 0;
    H[7] = (H[7] + h) | 0;
  }

  return H.map(x => {
    const hex = (x >>> 0).toString(16);
    return '00000000'.substring(hex.length) + hex;
  }).join('');
}

export function getClientDeviceId(): string {
  try {
    if (typeof window === 'undefined') return 'unknown_device';
    let devId = localStorage.getItem('vortex_client_device_id');
    if (!devId) {
      devId = `DEV-${Math.random().toString(36).substring(2, 9).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;
      localStorage.setItem('vortex_client_device_id', devId);
    }
    return devId;
  } catch {
    return `fallback_device_${Date.now()}`;
  }
}

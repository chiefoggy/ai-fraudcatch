class PcmCapture extends AudioWorkletProcessor {
  buffer = new ArrayBuffer(1920)
  offset = 0

  process(inputs) {
    const channel = inputs[0][0]
    if (!channel) return true
    let view = new DataView(this.buffer)
    for (const sample of channel) {
      const clipped = Math.max(-1, Math.min(1, sample))
      view.setInt16(this.offset, clipped < 0 ? clipped * 32768 : clipped * 32767, true)
      this.offset += 2
      if (this.offset === this.buffer.byteLength) {
        this.port.postMessage(this.buffer, [this.buffer])
        this.buffer = new ArrayBuffer(1920)
        view = new DataView(this.buffer)
        this.offset = 0
      }
    }
    return true
  }
}

registerProcessor('pcm-capture', PcmCapture)

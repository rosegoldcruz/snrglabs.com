/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  webpack: (config) => {
    // Avoid Webpack's WasmHash codepath (xxhash64) which can crash in some Node/toolchain combos.
    config.output = config.output || {}
    config.output.hashFunction = 'sha256'
    config.cache = false
    return config
  },
}

export default nextConfig

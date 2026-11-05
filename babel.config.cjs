// Solo lo usa Karma (webpack + babel). Vite compila con su propio pipeline.
module.exports = {
  presets: [["@babel/preset-env", { targets: { chrome: "100" } }], ["@babel/preset-react", { runtime: "automatic" }]],
  env: { coverage: { plugins: ["istanbul"] } },
};

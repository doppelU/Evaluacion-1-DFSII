process.env.CHROME_BIN = process.env.CHROME_BIN || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
process.env.BABEL_ENV = "coverage";

module.exports = function (config) {
  config.set({
    frameworks: ["jasmine", "webpack"],
    files: [{ pattern: "tests/**/*.spec.js*", watched: false }],
    preprocessors: { "tests/**/*.spec.js*": ["webpack"] },
    webpack: {
      mode: "development",
      devtool: false,
      resolve: { extensions: [".js", ".jsx"] },
      module: {
        rules: [
          { test: /\.jsx?$/, exclude: /node_modules/, use: "babel-loader" },
          // el package.json es "type: module": sin esto webpack exige la extensión en cada import
          { test: /\.jsx?$/, resolve: { fullySpecified: false } },
        ],
      },
    },
    reporters: ["spec", "coverage"],
    coverageReporter: {
      dir: "coverage",
      reporters: [{ type: "text-summary" }, { type: "html" }, { type: "lcovonly" }],
    },
    browsers: ["ChromeHeadlessNoSandbox"],
    customLaunchers: { ChromeHeadlessNoSandbox: { base: "ChromeHeadless", flags: ["--no-sandbox"] } },
    singleRun: true,
  });
};

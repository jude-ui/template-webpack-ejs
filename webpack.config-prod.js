const RemoveEmptyScriptsPlugin = require('webpack-remove-empty-scripts');
const BeautifyHtmlWebpackPlugin = require('beautify-html-webpack-plugin');
const RemoveFilesAfterBuildPlugin = require('./plugins/remove-files-after-build-plugin')
const { HtmlWebpackPlugins, scssEntries, getMinimizers } = require("./config.lib");
const useStringReplace = process.env.USE_STRING_REPLACE === 'true';

module.exports = {
  mode: 'production',
  entry: () => {
    return {
      ...scssEntries(),
    }
  },
  optimization: {
    minimize: getMinimizers().length > 0,
    minimizer: getMinimizers(),
  },
  module: {
    rules: [
      {
        test: /\.ejs$/,
        use: [
          {
            loader: 'html-loader',
            options: {
              attributes: false,
              minimize: {
                removeComments: false,
                conservativeCollapse: false,
              },
            }
          },
          "ejs-plain-loader"
        ]
      }
    ]
  },
  plugins: [
    ...HtmlWebpackPlugins(), // HTML 압축 관련 플러그인
    new RemoveEmptyScriptsPlugin(),
    new BeautifyHtmlWebpackPlugin(), // HTML 코드 포맷팅 플러그인 (예쁘게 정리)
    useStringReplace ? new RemoveFilesAfterBuildPlugin() : null,
  ].filter(Boolean),
  performance: {
    hints: false,
    maxEntrypointSize: 5120000,
    maxAssetSize: 5120000
  }
}
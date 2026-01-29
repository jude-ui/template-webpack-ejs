const path = require('path');
const CopyPlugin = require("copy-webpack-plugin");
const CssOutputPlugin = require('./plugins/css-output-plugin');
const { DEV_FOLDER, PROD_FOLDER, CSS_OUTPUT_STYLE, CSS_ASSET_PATH_REPLACEMENTS } = require('./config.settings');
const { getCopyPatterns } = require('./config.lib');


module.exports = (mode) => {
  const outputPath = mode === 'production' ? PROD_FOLDER : DEV_FOLDER
  const isProd = mode === 'production';
  const useStringReplace = process.env.USE_STRING_REPLACE === 'true';

  return {
    cache: {
      type: 'filesystem',
      buildDependencies: {
        config: [__filename]
      }
    },
    output: {
      path: path.resolve(__dirname, outputPath),
      filename: 'js/[name].js',
      publicPath: "/",
    },
    module: {
      rules: [
        {
          test: /\.js$/,
          exclude: /node_modules/,
          use: [
            {
              loader: 'babel-loader',
              options: {
                sourceType: 'unambiguous',
                presets: [
                  '@babel/preset-env',
                ],
                plugins: [['@babel/plugin-transform-runtime', { corejs: 3 }]]
              }
            },
          ]
        },
        {
          test: /\.(png|jpe?g|gif|svg)$/,
          use: {
            loader: 'file-loader',
            options: {
              name: '[name].[ext]',
              outputPath: 'images/',
            }
          }
        },
        {
          test: /\.s[ac]ss$/i,
          use: [
            {
              loader: "file-loader",
              options: {
                context: path.resolve(__dirname, 'src/css'),
                name: "css/[path][name].css", 
              },
            },
            ...(useStringReplace
              ? [{
                  loader: "string-replace-loader",
                  options: {
                    multiple: CSS_ASSET_PATH_REPLACEMENTS.map(({ search, replace, flags }) => ({ // SCSS 경로 치환 기능
                      search,
                      replace,
                      flags: flags || "g",
                    })),
                  },
                }]
              : []),
            "extract-loader",
            {
              loader: "css-loader",
              options: {
                url: false
              }
            },
            {
              loader: "sass-loader",
              options: {
                implementation: require("sass"),
                sassOptions: {
                  outputStyle: CSS_OUTPUT_STYLE
                },
                sourceMap: mode === 'development'
              },
            },
          ],
        },
      ]
    },
    plugins: [
      new CssOutputPlugin({
        mode,
      }),
      new CopyPlugin({
        patterns: getCopyPatterns(outputPath, useStringReplace)
      }),
    ]
  };
}
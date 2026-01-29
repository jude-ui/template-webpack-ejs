const path = require('path');
const { scssEntries, ejsEntries } = require("./config.lib");
const RemoveJsFromEjsPlugin = require('./plugins/remove-js-from-ejs-plugin');
const ExtraWatchWebpackPlugin = require('extra-watch-webpack-plugin');
const { DEV_FOLDER, USE_SOURCE_MAP } = require('./config.settings');

module.exports = {
  mode: 'development',
  cache: {
    type: 'filesystem',
    buildDependencies: {
      config: [__filename]
    }
  },
  entry: () => {
    return {
      ...scssEntries(),
      ...ejsEntries(),
      'index': './src/js/index.js', // 라이브리로드를 위한 빈 js 파일 최소 1개 엔트리 등록 용도
    }
  },
  module: {
    rules: [
      {
        test: /\.ejs$/,
        use: [
          {
            loader: "file-loader",
            options: {
              name(resourcePath) {
                const remove = path.resolve(__dirname, 'src/pages/')
                return resourcePath.replace(remove, 'html').replace(/\.ejs$/, '.html')
              },
            }
          },
          "extract-loader",
          {
            loader: 'html-loader',
            options: {
              attributes: false
            }
          },
          "ejs-plain-loader"
        ]
      }
    ]
  },
  plugins: [
    new ExtraWatchWebpackPlugin({
      dirs: [
        path.resolve(__dirname, 'src/css'),
        path.resolve(__dirname, 'src/pages')
      ],
    }),
    new RemoveJsFromEjsPlugin(),
  ],
  devtool: USE_SOURCE_MAP,
  devServer: {
    static: {
      directory: path.resolve(__dirname, DEV_FOLDER),
      watch: true,
    },
    devMiddleware: {
      writeToDisk: true
    },
    open: ['/html/index.html'],
    // open: false, // 개발 서버 작동시 index 페이지 자동 띄우지 않으려면 false 처리
    allowedHosts: 'all',
    // port,
    host: 'localhost',
    // client: {
    //   webSocketURL: {
    //     port: 8082
    //   }
    // }
  },
  performance: {
    hints: false,
    maxEntrypointSize: 5120000,
    maxAssetSize: 5120000
  }
};
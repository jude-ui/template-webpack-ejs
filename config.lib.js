const glob = require('glob');
const path = require('path');
const fs = require('fs');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');
const { IS_JS_MINIFY, CSS_OUTPUT_STYLE, FILES_TO_MINIFY, CSS_ASSET_PATH_REPLACEMENTS } = require('./config.settings');

const ejsEntries = () => {
  let result = {}
  const ejsList = glob.sync(`src/pages/**/*.ejs`)

  ejsList.forEach(item => {
    const key = item
      .replace(/^src\/pages\//, 'js-from-html/')
      .replace(/\.ejs$/, '')
    const value = `./${item}`;
    result[key] = value
  })

  return result
}

const scssEntries = () => {
  let result = {}
  const scssList = glob.sync('src/css/**/[!_]*.scss')

  scssList.forEach(item => {
    const key = 'js-from-scss-' + item
      .replace(/^src\/css\//, '')
      .replace(/\.scss$/, '')
    const value = `./${item}`
    result[key] = value
  })

  return result
}

// CSS 경로 치환을 위한 transform 함수 (CopyPlugin용)
const cssStringReplace = (useStringReplace) => {
  return (content, absoluteFrom) => {
    if (useStringReplace && absoluteFrom.endsWith('.css')) {
      let transformedContent = content.toString(); // Buffer를 string으로 변환
      CSS_ASSET_PATH_REPLACEMENTS.forEach(({ search, replace, flags }) => {
        const regex = new RegExp(search, flags || 'g');
        transformedContent = transformedContent.replace(regex, replace);
      });
      return transformedContent; // string 반환 (Webpack이 Buffer로 처리)
    }
    return content; // 치환 안 할 경우 원본 반환
  };
};

// minimizers 배열 생성 함수 (webpack.config-prod.js에서 옮김)
const getMinimizers = () => {
  // 문자열 패턴을 안전하게 정규식으로 변환
  function toRegExpFromString(pattern) {
    const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // 끝이 해당 파일명으로 끝나는지만 체크
    return new RegExp(escaped + '$');
  }

  // config.settings.js 의 FILES_TO_MINIFY 를 모두 RegExp 배열로 변환
  const cssMinifyIncludePatterns = (FILES_TO_MINIFY || []).map((pattern) => {
    if (pattern instanceof RegExp) return pattern;
    return toRegExpFromString(pattern);
  });

  // JS / CSS 압축 여부에 따라 minimizer 배열 구성
  const minimizers = [];

  // 1) JS 압축 플래그가 true이면 기본 Terser 등도 살리고 싶을 때
  if (IS_JS_MINIFY) {
    minimizers.push('...'); // webpack 기본 minimizer(Terser 등) 유지
  }

  // 2) CSS_OUTPUT_STYLE 이 'expanded' 인 경우에만,
  //    FILES_TO_MINIFY 에 지정된 CSS 파일들만 따로 압축
  if (CSS_OUTPUT_STYLE === 'expanded' && cssMinifyIncludePatterns.length > 0) {
    minimizers.push(
      new CssMinimizerPlugin({
        include: cssMinifyIncludePatterns,
        // 필요하면 여기서 test/exclude 등 추가로 세분화 가능
      })
    );
  }

  return minimizers;
};

const getCopyPatterns = (outputPath, useStringReplace) => {
  return [
    {
      context: 'src',
      from: 'css/**/*.css',
      to: path.resolve(__dirname, outputPath),
      noErrorOnMissing: true,
      transform: cssStringReplace(useStringReplace)
    },
    {
      context: 'src',
      from: 'images/**/*',
      to: path.resolve(__dirname, outputPath),
      noErrorOnMissing: true
    },
    {
      context: 'src',
      from: 'fonts/**/*',
      to: path.resolve(__dirname, outputPath),
      noErrorOnMissing: true
    },
    {
      context: 'src',
      from: 'js/**/*',
      to: path.resolve(__dirname, outputPath),
      noErrorOnMissing: true
    }
  ];
};

const HtmlWebpackPlugins = () => {
  const templates = glob.sync('src/pages/**/[!_]*.ejs');
  return templates.map((template) => {
    let filename = template
      .replace(/^src\/pages/, 'html')
      .replace(/\.ejs$/, '.html');
    if (filename === 'html/index.html') {
      filename = 'index.html';
    }
    return new HtmlWebpackPlugin({
      template,
      filename,
      inject: false,
      minify: {
        collapseWhitespace: true,
        keepClosingSlash: true,
        removeComments: false,
        removeRedundantAttributes: false,
        removeScriptTypeAttributes: true,
        removeStyleLinkTypeAttributes: true,
        useShortDoctype: true
      }
    })
  });
}

module.exports = {
  ejsEntries,
  scssEntries,
  getMinimizers,
  getCopyPatterns,
  HtmlWebpackPlugins,
}

// exports.jsEntries = () => {
//   let result = {}
//   const jsList = glob.sync('src/js/*.js')

//   jsList.forEach(item => {
//     let key = item
//       .replace(/^src\/js\//, '')
//       .replace(/\.js$/, '')

//     // 파일명이 'index.js'일 때만 엔트리 객체에 추가
//     if (key === 'index' && fs.statSync(item).isFile()) {
//       const value = `./${item}`
//       result[key] = value
//     }
//   })

//   return result
// }


// const SpritesmithPlugin = require('webpack-spritesmith');
// const { spriteDirName, _spriteSourcesPath, spriteRatioOptions, retinaSuffix, spriteCssOutputPath, irCss } = require('./sprite-options');

// const spriteDirName = 'sprites'
// const _spriteSourcesPath = `src/images/${spriteDirName}*/*`
/**
 * spriteRatioOptions
 * 스프라이트 CSS 구성 방식을 지정하는 옵션. 다음 중 하나를 선택:
 * - 'none': 스프라이트 이미지를 생성하지 않음 (기능 비활성화).
 * - 'basic': 1배 이미지로만 스프라이트를 생성. PC 기반 페이지 작업에 적합.
 * - 'retina': 2배 이미지로만 스프라이트를 생성. 모바일과 레티나 디스플레이를 구분 없이 모두 지원할 때 사용.
 * - 'both': 1배와 2배 이미지를 모두 생성. 화면 해상도에 따라 성능을 최적화하려면 사용. retinaSuffix로 2배 이미지 접미사를 지정해야 함.
 */
// const spriteRatioOptions = 'none'
// const retinaSuffix = '_2x'
// const spriteCssOutputPath = '/css';
// const irCss = 'display:block;overflow:hidden;font-size:1px;line-height:0;color:transparent';


// exports.sprites = (outputPath) => {
//   const spriteDirsPaths = glob.sync(_spriteSourcesPath);
//   const getDirName = (dirPath) => path.basename(dirPath);

//   const getSpriteImageName = (dirPath, outputPath, spriteDirName) => {
//     const spPath = dirPath
//       .replace(/^(.*?)\//, `${outputPath}/`)
//       .replace(/\/[^/]+\/([^/]+)$/, '/');
//     return `${spPath}${spriteDirName}-${getDirName(dirPath)}`;
//   };

//   const getCssFileName = (dirPath, spriteDirName) => {
//     return dirPath
//       .replace(/\/[^/]+$/, '')
//       .replace(/\/[^/]*\//, `${spriteCssOutputPath}/`)
//       .replace(/\/[^/]+$/, `/${spriteDirName}-${getDirName(dirPath)}`);
//   };

//   // 문자열 기반 옵션 처리
//   const isNone = spriteRatioOptions === 'none';
//   const isBasic = spriteRatioOptions === 'basic';
//   const isRetina = spriteRatioOptions === 'retina';
//   const isBoth = spriteRatioOptions === 'both';

//   const getTemplateFunction = () => {
//     const getSpriteCommonCss = (generatedSpriteData) => {
//       const { image, width, height } = generatedSpriteData;
//       const folderName = image.split('-')[1].match(/(.*)\./)[1];
//       const backgroundSize = isRetina ? `${width/2}px ${height/2}px` : `${width}px ${height}px`;
//       return `@charset "utf-8";\n.[DIR_NAME]_comm{[IR_CSS];background:url([IMG]) 0 0 no-repeat;background-size:[BG_SIZE]}`
//         .replace('[DIR_NAME]', folderName)
//         .replace('[IR_CSS]', irCss)
//         .replace('[IMG]', image)
//         .replace('[BG_SIZE]', backgroundSize);
//     };

//     const getSpriteGeneralImageCss = (sprites) => {
//       return sprites.map((sprite) => {
//         const width = isRetina ? sprite.width/2 : sprite.width;
//         const height = isRetina ? sprite.height/2 : sprite.height;
//         const offset_x = isRetina ? sprite.offset_x/2 : sprite.offset_x;
//         const offset_y = isRetina ? sprite.offset_y/2 : sprite.offset_y;
//         return `.${sprite.name}{width:[W]px;height:[H]px;background-position:[X]px [Y]px}`
//           .replace('[W]', width)
//           .replace('[H]', height)
//           .replace('[X]', offset_x)
//           .replace('[Y]', offset_y);
//       }).join('\n');
//     };

//     const templateFunction = (data) => {
//       const commonSpriteCss = getSpriteCommonCss(data.spritesheet);
//       const generalCss = getSpriteGeneralImageCss(data.sprites);

//       if (isRetina) {
//         return `${commonSpriteCss}\n${generalCss}`;
//       } else if (isBoth) {
//         const generalData = data.spritesheet;
//         const folderName = generalData.image.split('-')[1].match(/(.*)\./)[1];
//         const retinaMediaQuery = '@media' + `\n` +
//                                  'only screen and (-webkit-min-device-pixel-ratio: 1.5),' + `\n` +
//                                  'only screen and(min-device-pixel-ratio: 1.5),' + `\n` +
//                                  'only screen and(min-resolution: 144dpi),' + `\n` +
//                                  'only screen and(min-resolution: 1.5dppx)';
//         const retinaSpriteCss = `  .${folderName}_comm{background-image:url(${data.retina_spritesheet.image})}`;
//         return `${commonSpriteCss}\n${generalCss}\n\n${retinaMediaQuery} {\n${retinaSpriteCss}\n}`;
//       } else {
//         return `${commonSpriteCss}\n${generalCss}`; // 'basic' 또는 기타 경우
//       }
//     };

//     const templateType = (isBasic || isRetina) ? 'function_based_template' : 'function_based_template_retina';
//     return { [templateType]: templateFunction };
//   };

//   // 'none'일 때는 빈 배열 반환
//   return (isNone || (!isBasic && !isRetina && !isBoth))
//     ? []
//     : spriteDirsPaths.map((dirPath) => {
//         const pluginOptions = {
//           src: {
//             cwd: path.resolve(__dirname, dirPath),
//             glob: '**/*'
//           },
//           target: {
//             image: path.resolve(__dirname, `${getSpriteImageName(dirPath, outputPath, spriteDirName)}.png`),
//             css: [
//               [path.resolve(__dirname, `${getCssFileName(dirPath, spriteDirName)}.css`), {
//                 format: 'function_based_template'
//               }],
//             ]
//           },
//           customTemplates: getTemplateFunction(),
//           apiOptions: {
//             cssImageRef: `../${getSpriteImageName(dirPath, outputPath, spriteDirName).replace(/^(dev|build)\//, '')}.png`,
//             generateSpriteName: (filePath) => {
//               const fileName = path.basename(filePath, '.png');
//               return `${getDirName(dirPath)}_${fileName}`;
//             },
//           },
//           spritesmithOptions: {
//             padding: 10
//           },
//         };

//         if (isBoth) {
//           pluginOptions.retina = retinaSuffix;
//         }

//         return new SpritesmithPlugin(pluginOptions);
//       });
// };
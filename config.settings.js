const DEV_FOLDER = 'dev'; // 개발 서버 작동시 바라보는(기준이 되는) 폴더 이름
const PROD_FOLDER = 'build'; // 빌드시 생성되는 폴더 이름
const USE_SOURCE_MAP = 'eval-cheap-module-source-map'; // scss 소스맵 사용 여부 (미사용시 false), (https://webpack.kr/configuration/devtool/)
const DEV_SERVER_PORT = 8080; // 개발 서버 포트 번호
const IS_JS_MINIFY = false; // 빌드시 js 압축 유무
const CSS_OUTPUT_STYLE = 'expanded'; // 개발, 빌드시 css 출력 방식 설정 ('compressed', 'expanded' 둘 중 하나로 설정 *compressed로 설정할시 언어셋 설정 및 모든 주석 사라짐)

const COMPONENTS_CSS_VERSION = '260102';
const COMPONENTS_UTILITY_VERSION = '251204';
const FILES_TO_MINIFY = [ // CSS_OUTPUT_STYLE 가 'expanded' 일 경우에만 특정 css 폴더 및 파일을 별도 압축
  `css/components_${COMPONENTS_CSS_VERSION}.css`, // 컴포넌트 css
  `css/utility_${COMPONENTS_UTILITY_VERSION}.css`, // 유틸리티 클래스
  /css\/custom\/.*\.css$/i, // custom 폴더
];

const CSS_ASSET_PATH_REPLACEMENTS = [ // CSS 빌드시 치환할 문자열 (빌드시 npm run build2 를 사용하여 적용)
  { search: '../images/',  replace: '${imgDirectory}' },
  { search: '../../../fonts/',  replace: '${fontDirectory}' },
  { search: '../fonts/',  replace: '${fontDirectory}' },
];

const REMOVE_FILES_AFTER_BUILD = [ // 빌드시 제거할 파일 또는 폴더 목록
  'css/guide',
  'html/components',
  'html/guide',
  'html/snippet',
  'images/guide',
  'images/favicon-html-local.ico',
  'images/favicon-html.ico',
  'js/index.js',
  'js/guide',
];

module.exports = {
  DEV_FOLDER,
  PROD_FOLDER,
  USE_SOURCE_MAP,
  DEV_SERVER_PORT,
  IS_JS_MINIFY,
  CSS_OUTPUT_STYLE,
  FILES_TO_MINIFY,
  CSS_ASSET_PATH_REPLACEMENTS,
  REMOVE_FILES_AFTER_BUILD,
}
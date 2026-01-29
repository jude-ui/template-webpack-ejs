const glob = require('glob');
const fs = require('fs');

// 기존 플러그인에서 복사한 함수들 (그룹화·로그·정렬)
function extractMeta(ejsPath) {
  const data = fs.readFileSync(ejsPath, 'utf8');
  const metaMatch = data.match(/<%#([\s\S]*?)#%>/); // 정규식으로 안전 추출
  if (!metaMatch) return null;
  return metaMatch[1].trim().replace(/'/g, '"').replace(/\n/g, ''); // ' → " , 줄바꿈 제거
}

function validMeta(meta) {
  if (!meta) return false;
  try {
    JSON.parse(meta);
    return true;
  } catch (e) {
    return false;
  }
}

function groupPagesByDepth(pages) {
  const newGroups = {};
  for (const page of pages) {
    const groupName = page.group;
    if (!newGroups[groupName]) {
      newGroups[groupName] = [];
    }
    newGroups[groupName].push(page);
  }

  const sortByNumeric = (a, b) => {
    if (!/^\d/.test(a) && /^\d/.test(b)) return -1;
    if (/^\d/.test(a) && !/^\d/.test(b)) return 1;
    const numA = parseInt(a.match(/\d+/)) || 0;
    const numB = parseInt(b.match(/\d+/)) || 0;
    if (numA !== numB) return numA - numB;
    const strA = a.replace(/^\d+/, '');
    const strB = b.replace(/^\d+/, '');
    return strA.localeCompare(strB);
  };

  const sortedKeys = Object.keys(newGroups).sort(sortByNumeric);
  const resultFileIndex = {};
  for (const key of sortedKeys) {
    resultFileIndex[key] = newGroups[key].sort((a, b) => sortByNumeric(a.depth, b.depth));
  }
  return resultFileIndex;
}

function logPagesWithoutMetaInfo(nonMetaPages) {
  console.log('\x1b[33;1m', '========================================');
  console.log('\x1b[33;1m', '페이지 정보 데이터 없는 템플릿 파일 목록');
  console.log('\x1b[33;1m', nonMetaPages);
  console.log('\x1b[33;1m', '========================================');
}

function logPagesWithInvalidMetaInfo(errorMetaPages) {
  console.log('\x1b[31;1m', '==============================================');
  console.log('\x1b[31;1m', '페이지 정보 데이터 표기 오류 템플릿 파일 목록', '\n');
  console.log('\x1b[31;1m', errorMetaPages, '\n');
  console.log('\x1b[31;1m', '==============================================');
}

// 메인 로직
const ejsList = glob.sync(`src/pages/**/*.ejs`, { nosort: true }).slice(1); // index.ejs 제외
const pages = [];
const nonMetaPages = [];
const errorMetaPages = [];

ejsList.forEach(ejsPath => {
  const isUnderscored = /\/[^\/]*_.*$/.test(ejsPath);
  const meta = extractMeta(ejsPath);
  const isValid = validMeta(meta);
  if (!meta) {
    if (!isUnderscored) nonMetaPages.push(ejsPath);
  } else if (!isValid) {
    errorMetaPages.push(ejsPath);
  } else {
    const metaJson = JSON.parse(meta);
    metaJson.path = ejsPath.replace(/^src\/pages\//, '').replace(/\.ejs$/, '.html');
    pages.push(metaJson);
  }
});

if (nonMetaPages.length > 0) logPagesWithoutMetaInfo(nonMetaPages);
if (errorMetaPages.length > 0) logPagesWithInvalidMetaInfo(errorMetaPages);

const sortedPages = groupPagesByDepth(pages);
fs.writeFileSync('src/pages/index.json', JSON.stringify(sortedPages, null, 2)); // 예쁘게 포맷팅
console.log('index.json 생성 완료!');
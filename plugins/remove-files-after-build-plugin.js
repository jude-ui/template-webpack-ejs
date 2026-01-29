const path = require('path');
const rimraf = require('rimraf');  // 폴더 삭제 위해 (이미 package.json에 rimraf 있음)

class RemoveFilesAfterBuildPlugin {
  apply(compiler) {
    const NAME = 'remove-files-after-build-plugin';
    const outputPath = compiler.options.output.path;  // build/ 또는 dev/ 경로

    compiler.hooks.done.tap(NAME, () => {
      const { REMOVE_FILES_AFTER_BUILD } = require('../config.settings');  // 배열 불러옴
      REMOVE_FILES_AFTER_BUILD.forEach(file => {
        const fullPath = path.resolve(outputPath, file);
        rimraf.sync(fullPath);  // 파일 or 폴더 삭제 (sync로 간단)
        // console.log(`[RemoveFilesAfterBuildPlugin] Deleted: ${file}`); // 삭제 로그
      });
    });
  }
}

module.exports = RemoveFilesAfterBuildPlugin;
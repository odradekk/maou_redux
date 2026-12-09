module.exports = {
  env: {
    node: true,
    es6: true,
    // #138：test/event-first.test.js 用 BigInt 拆超安全整数的原打包值
    // （no-undef 的全局表来自 env，parserOptions.ecmaVersion 只管解析）
    es2020: true,
  },
  extends: ['eslint:recommended', 'plugin:prettier/recommended'],
  parserOptions: {
    ecmaVersion: 'latest',
  },
  root: true,
  // 引擎生成的开发套件（#903）不做格式检查，理由见 .prettierignore 的同名条目：
  // 生成区是引擎的逐字输出，重排会在下次【生成开发套件】时被覆盖。其余规则
  // （no-undef / no-unused-vars 等）照常作用到手写区。
  overrides: [
    {
      files: ['ere/era-utils/**/*.js'],
      rules: { 'prettier/prettier': 'off' },
    },
  ],
  rules: {
    // #846：全库的 == / != 已改成严格相等。不设 { null: 'ignore' }——全仓没有
    // 需要「同时命中 null 与 undefined」的宽松判定；唯一一处是引擎源码的逐句
    // 转写（test/helpers/engine-bundle.js 里的空单元格兜底），在那一行原地用
    // 禁行注释写明理由。
    eqeqeq: 'error',
    'prettier/prettier': [
      'warn',
      {
        endOfLine: 'auto',
        semi: true,
        singleQuote: true,
        trailingComma: 'all',
      },
    ],
    // 同步输出 API 立即返回，await 只是多一个微任务（#842）：等待语义一律由
    // printAndWait / waitAnyKey / input / delay 与存档系列承担。
    'no-restricted-syntax': [
      'error',
      {
        selector:
          'AwaitExpression[argument.callee.object.name="era"][argument.callee.property.name=/^(print|println|printButton|printMultiColumns|printInColRows|printImage|printWholeImage|printLineChart|printProgress|drawLine|replaceText|replaceInColRows|notify|setToBottom|setAlign)$/]',
        message:
          '同步输出 API 不需要 await（#842）：需要等键请用 era.printAndWait / era.waitAnyKey。',
      },
    ],
  },
};

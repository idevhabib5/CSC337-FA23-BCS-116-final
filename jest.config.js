module.exports=require('next/jest')({dir:'./'})({testEnvironment:'jsdom',testMatch:['**/*.test.jsx'],moduleNameMapper:{'^@/(.*)$':'<rootDir>/$1'}})

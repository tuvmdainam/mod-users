const { ModuleFederationPlugin } = require('webpack/lib/container/ModuleFederationPlugin')
const HtmlWebpackPlugin = require('html-webpack-plugin')
const path = require('path')
const webpack = require('webpack')
const deps = require('./package.json').dependencies

const isStandalone = process.env.STANDALONE === 'true'
const mfePort = 3003

module.exports = {
  entry: './src/index.js',
  output: {
    publicPath: `http://localhost:${mfePort}/`,
    path: path.resolve(__dirname, 'dist'),
    clean: true,
  },
  resolve: {
    extensions: ['.js', '.jsx'],
    alias: isStandalone ? {
      'shell/useAuth':       path.resolve(__dirname, 'src/__mocks__/shell/useAuth.js'),
      'shell/api':           path.resolve(__dirname, 'src/__mocks__/shell/api.js'),
      'shell/eventBus':      path.resolve(__dirname, 'src/__mocks__/shell/eventBus.js'),
      'shell/errorReporter': path.resolve(__dirname, 'src/__mocks__/shell/errorReporter.js'),
    } : {},
  },
  plugins: [
    new webpack.DefinePlugin({
      'process.env.STANDALONE': JSON.stringify(process.env.STANDALONE || 'false'),
      'process.env.REACT_APP_BACKEND_URL': JSON.stringify(
        process.env.REACT_APP_BACKEND_URL || 'http://localhost:4000',
      ),
    }),
    new ModuleFederationPlugin({
      name: 'users',
      filename: 'remoteEntry.js',
      exposes: {
        './App': './src/App',
        './UserAvatar': './src/components/UserAvatar.jsx',
        './UserBadge': './src/components/UserBadge.jsx',
        './useUserInfo': './src/hooks/useUserInfo.js',
        './mockUsers': './src/data/mockUsers.js',
      },
      remotes: isStandalone ? {} : {
        shell: 'shell@http://localhost:3000/remoteEntry.js',
      },
      shared: {
        react:              { singleton: true, requiredVersion: deps['react'] },
        'react-dom':        { singleton: true, requiredVersion: deps['react-dom'] },
        'react-router-dom': { singleton: true, requiredVersion: deps['react-router-dom'] },
      },
    }),
    new HtmlWebpackPlugin({
      template: './public/index.html',
    }),
  ],
  devServer: {
    port: mfePort,
    headers: { 'Access-Control-Allow-Origin': '*' },
    historyApiFallback: true,
  },
  module: {
    rules: [
      {
        test: /\.(js|jsx)$/,
        use: 'babel-loader',
        exclude: /node_modules/,
      },
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader', 'postcss-loader'],
      },
    ],
  },
}

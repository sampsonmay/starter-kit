const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const CssMinimizerPlugin = require("css-minimizer-webpack-plugin");
const TerserPlugin = require('terser-webpack-plugin');
const RemovePlugin = require('remove-files-webpack-plugin');
const RemoveEmptyScriptsPlugin = require('webpack-remove-empty-scripts');
const path = require('path');

module.exports = (env, argv) => ({
    mode: 'development',
    devtool: argv.mode === 'production' ? false : 'source-map',
    entry: {
        "main": "./src/js/index",
        "modules": "./src/js/modules",
        "rte-common": "./src/scss/rte/rte-common.scss",
        "rte": "./src/scss/rte/rte.scss"
    },
    output: {
        path: path.resolve(__dirname, 'wwwroot/assets'),
        filename: 'js/[name].js',
        chunkFilename: 'js/[id].[chunkhash].js'
    },
    module: {
        rules: [
            {
                test: /\.s?css$/,
                use: [
                    MiniCssExtractPlugin.loader,
                    { loader: "css-loader", options: { url: false, sourceMap: false } },
                    { loader: "sass-loader", options: {
                            sourceMap: false,
                            sassOptions: {
                                includePaths: ["node_modules", "src/scss"],
                            }
                        }
                    }
                ],
            },
        ],
    },
    optimization: {
        splitChunks: {
            cacheGroups: {
                commons: {
                    test: /[\\/]node_modules[\\/]/,
                    name: "vendor",
                    chunks: "initial",
                    enforce: true,
                },
            },
        },
        minimizer: [
            new CssMinimizerPlugin({
                minimizerOptions: {
                    preset: [
                        "default",
                        {
                            discardComments: {
                                removeAll: true
                            },
                        },
                    ],
                },
            }),
            new TerserPlugin({
                terserOptions: {
                    format: {
                        comments: false,
                    },
                },
                extractComments: false
            }),
        ],
    },
    plugins: [
        new RemoveEmptyScriptsPlugin(),
        new MiniCssExtractPlugin({
            filename: ({ chunk }) => chunk.name.startsWith("rte") ? "../css/[name].css" : "css/[name].css",
            chunkFilename: "css/[id].css"
        }),
        new RemovePlugin({
            before: {
                include: [
                    'wwwroot/assets/css',
                    'wwwroot/assets/js'
                ]
            }
        }),
    ],
});

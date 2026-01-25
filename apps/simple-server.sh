#!/bin/bash

# 获取脚本所在目录
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
# 默认 dist 目录在脚本所在目录的 dist 子目录下 (即 apps/dist)
TARGET_DIR="$SCRIPT_DIR/dist"

# 如果当前脚本被放在了 dist 目录里面，或者用户只拷贝了 dist 内容
if [ ! -d "$TARGET_DIR" ]; then
    if [ -f "$SCRIPT_DIR/index.html" ]; then
        TARGET_DIR="$SCRIPT_DIR"
    else
        echo "错误: 在 $SCRIPT_DIR 下找不到 dist 目录。"
        echo "请确保已经运行了 build 命令，或者将此脚本放在包含 dist 的目录中。"
        exit 1
    fi
fi

echo "正在启动静态文件服务器..."
echo "根目录: $TARGET_DIR"

cd "$TARGET_DIR"

PORT=8000
HOST="http://localhost:$PORT"

# 在后台启动打开浏览器的操作，延迟1秒等待服务器启动
(
    sleep 1
    if command -v open >/dev/null 2>&1; then
        # MacOS
        open "$HOST"
    elif command -v xdg-open >/dev/null 2>&1; then
        # Linux
        xdg-open "$HOST"
    elif command -v start >/dev/null 2>&1; then
        # Windows Git Bash
        start "$HOST"
    else
        echo "请手动在浏览器访问: $HOST"
    fi
) &

# 优先使用 python3，MacOS 一般自带 python3 (新版) 或 python (旧版)
if command -v python3 >/dev/null 2>&1; then
    echo "使用 Python 3 启动服务器..."
    python3 -m http.server $PORT
elif command -v python >/dev/null 2>&1; then
    echo "使用 Python 2 启动服务器..."
    python -m SimpleHTTPServer $PORT
else
    echo "错误: 未找到 Python 环境。"
    echo "此脚本依赖系统自带的 Python 来启动简单的 Web 服务器。"
    exit 1
fi

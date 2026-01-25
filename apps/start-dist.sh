#!/bin/bash

# 确保在当前脚本所在目录执行，或者切换到正确目录
# 如果用户从根目录运行，需要进入 apps 目录，或者这个脚本就在 apps 目录下被调用

# 获取脚本所在目录的绝对路径
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# 进入脚本所在目录
cd "$SCRIPT_DIR"

echo "Starting preview of dist folder..."
pnpm run preview

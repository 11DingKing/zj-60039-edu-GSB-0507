#!/bin/bash

echo "🔄 重启在线课程学习平台..."

PROJECT_DIR=$(pwd)

# 查找并停止已运行的进程
echo "🛑 停止现有服务..."

# 使用 lsof 查找端口进程
if command -v lsof >/dev/null 2>&1; then
  PORT3000=$(lsof -t -i:3000 2>/dev/null)
  PORT5173=$(lsof -t -i:5173 2>/dev/null)
  
  if [ -n "$PORT3000" ]; then
    echo "🛑 停止后端服务 (端口 3000, PID: $PORT3000)"
    kill -9 $PORT3000 2>/dev/null
  fi
  
  if [ -n "$PORT5173" ]; then
    echo "🛑 停止前端服务 (端口 5173, PID: $PORT5173)"
    kill -9 $PORT5173 2>/dev/null
  fi
else
  # 使用 pkill 作为备选
  echo "🛑 使用 pkill 停止相关进程..."
  pkill -f "npm run dev" 2>/dev/null
  pkill -f "node.*vite" 2>/dev/null
  pkill -f "nest start" 2>/dev/null
fi

# 检查 PID 文件并停止
if [ -f "$PROJECT_DIR/backend.pid" ]; then
  BACKEND_PID=$(cat "$PROJECT_DIR/backend.pid")
  if kill -0 $BACKEND_PID 2>/dev/null; then
    echo "🛑 停止后端进程 (PID: $BACKEND_PID)"
    kill -9 $BACKEND_PID 2>/dev/null
  fi
  rm -f "$PROJECT_DIR/backend.pid"
fi

if [ -f "$PROJECT_DIR/frontend.pid" ]; then
  FRONTEND_PID=$(cat "$PROJECT_DIR/frontend.pid")
  if kill -0 $FRONTEND_PID 2>/dev/null; then
    echo "🛑 停止前端进程 (PID: $FRONTEND_PID)"
    kill -9 $FRONTEND_PID 2>/dev/null
  fi
  rm -f "$PROJECT_DIR/frontend.pid"
fi

sleep 2

# 检查目录
if [ ! -d "backend" ] || [ ! -d "frontend" ]; then
  echo "❌ 目录结构不完整"
  exit 1
fi

echo ""
echo "🚀 重新启动服务..."

# 启动后端
cd "$PROJECT_DIR/backend"
echo "🔵 启动后端服务 (端口 3000)..."
npm run start:dev > "$PROJECT_DIR/backend.log" 2>&1 &
BACKEND_PID=$!

echo "⏳ 等待后端启动完成..."
sleep 8

# 启动前端
cd "$PROJECT_DIR/frontend"
echo "🔴 启动前端服务 (端口 5173)..."
npm run dev > "$PROJECT_DIR/frontend.log" 2>&1 &
FRONTEND_PID=$!

sleep 3

echo ""
echo "======================================================================"
echo "✅ 服务已重启！"
echo ""
echo "📱 前端地址: http://localhost:5173"
echo "🔧 后端API:  http://localhost:3000/api"
echo "📝 后端日志: $PROJECT_DIR/backend.log"
echo "📝 前端日志: $PROJECT_DIR/frontend.log"
echo ""
echo "测试账户:"
echo "  管理员: admin@example.com / admin123"
echo "  讲师1:  instructor1@example.com / 123456"
echo "  讲师2:  instructor2@example.com / 123456"
echo "  学员:   student1@example.com / 123456"
echo ""
echo "进程 ID:"
echo "  后端 PID: $BACKEND_PID"
echo "  前端 PID: $FRONTEND_PID"
echo ""
echo "按 Ctrl+C 停止所有服务，或使用 ./restart.sh 再次重启"
echo "======================================================================"

# 保存 PID 到文件
echo "$BACKEND_PID" > "$PROJECT_DIR/backend.pid"
echo "$FRONTEND_PID" > "$PROJECT_DIR/frontend.pid"

# 等待用户中断
trap 'echo "🛑 正在停止服务..."; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; rm -f "$PROJECT_DIR/backend.pid" "$PROJECT_DIR/frontend.pid"; exit 0' INT

wait $BACKEND_PID $FRONTEND_PID

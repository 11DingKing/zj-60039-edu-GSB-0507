#!/bin/bash

echo "🚀 启动在线课程学习平台..."

PROJECT_DIR=$(pwd)

# 检查 backend 目录
if [ ! -d "backend" ]; then
  echo "❌ 未找到 backend 目录"
  exit 1
fi

# 检查 frontend 目录
if [ ! -d "frontend" ]; then
  echo "❌ 未找到 frontend 目录"
  exit 1
fi

echo "📦 检查并安装依赖..."

# 安装 backend 依赖
cd backend
if [ ! -d "node_modules" ]; then
  echo "📦 安装后端依赖..."
  npm install
fi

# 安装 frontend 依赖
cd ../frontend
if [ ! -d "node_modules" ]; then
  echo "📦 安装前端依赖..."
  npm install
fi

cd "$PROJECT_DIR"

echo "🔧 准备数据库..."

# 创建数据库（如果不存在）
echo "🔍 检查并创建数据库..."
if command -v docker >/dev/null 2>&1; then
  # 检查容器是否存在
  if docker ps --format '{{.Names}}' | grep -q "dev-postgres"; then
    echo "🐳 使用 Docker 容器 dev-postgres 创建数据库..."
    # 检查数据库是否已存在
    DB_EXISTS=$(docker exec dev-postgres psql -U dev -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='db_zj_60039'" 2>/dev/null)
    if [ "$DB_EXISTS" = "1" ]; then
      echo "✅ 数据库 db_zj_60039 已存在"
    else
      echo "📝 创建数据库 db_zj_60039..."
      docker exec -e PGPASSWORD=dev123456 dev-postgres psql -U dev -d postgres -c "CREATE DATABASE db_zj_60039" 2>/dev/null
      if [ $? -eq 0 ]; then
        echo "✅ 数据库创建成功"
      else
        echo "⚠️  数据库可能已存在或创建失败，继续执行..."
      fi
    fi
  else
    # 尝试直接使用 psql 命令
    if command -v psql >/dev/null 2>&1; then
      echo "🔧 尝试使用本地 psql 创建数据库..."
      DB_EXISTS=$(PGPASSWORD=dev123456 psql -U dev -d postgres -h localhost -tAc "SELECT 1 FROM pg_database WHERE datname='db_zj_60039'" 2>/dev/null)
      if [ "$DB_EXISTS" = "1" ]; then
        echo "✅ 数据库 db_zj_60039 已存在"
      else
        PGPASSWORD=dev123456 psql -U dev -d postgres -h localhost -c "CREATE DATABASE db_zj_60039" 2>/dev/null
        if [ $? -eq 0 ]; then
          echo "✅ 数据库创建成功"
        else
          echo "⚠️  数据库可能已存在或创建失败，继续执行..."
        fi
      fi
    else
      echo "⚠️  未检测到 PostgreSQL 客户端，请确保数据库 db_zj_60039 已创建"
    fi
  fi
else
  echo "⚠️  未检测到 Docker，请确保数据库 db_zj_60039 已存在于 PostgreSQL"
fi

cd backend

# 检查 .env 文件
if [ ! -f ".env" ]; then
  echo "⚠️  未找到 .env 文件，创建默认配置..."
  cat > .env << 'EOF'
# Database
DATABASE_URL="postgresql://dev:dev123456@localhost:5432/db_zj_60039"

# Redis
REDIS_URL="redis://default:redis123456@localhost:6379"

# JWT
JWT_SECRET="zj_60039_jwt_secret_key_2024"
JWT_EXPIRES_IN="7d"

# Server
PORT=3000
EOF
  echo "✅ .env 文件已创建"
fi

# 运行 Prisma 迁移
echo "🔄 运行数据库迁移..."
npx prisma generate
npx prisma db push

# 运行种子数据
echo "🌱 生成种子数据..."
npx prisma db seed

cd "$PROJECT_DIR"

echo "🌟 启动服务..."

# 清理旧的进程
echo "🛑 检查并停止旧进程..."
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
fi

sleep 2

# 启动后端（后台运行）
cd backend
echo "🔵 启动后端服务 (端口 3000)..."
npm run start:dev > ../backend.log 2>&1 &
BACKEND_PID=$!

echo "⏳ 等待后端启动完成..."
sleep 8

# 检查后端是否启动成功
if curl -s http://localhost:3000/api >/dev/null 2>&1; then
  echo "✅ 后端服务启动成功"
else
  echo "⚠️  后端服务可能未完全启动，请稍后检查"
fi

# 启动前端
cd "$PROJECT_DIR/frontend"
echo "🔴 启动前端服务 (端口 5173)..."
npm run dev > ../frontend.log 2>&1 &
FRONTEND_PID=$!

sleep 3

echo ""
echo "======================================================================"
echo "✅ 服务已启动！"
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
echo "按 Ctrl+C 停止所有服务，或使用 ./restart.sh 重启"
echo "======================================================================"

# 保存 PID 到文件
echo "$BACKEND_PID" > "$PROJECT_DIR/backend.pid"
echo "$FRONTEND_PID" > "$PROJECT_DIR/frontend.pid"

# 等待用户中断
trap 'echo "🛑 正在停止服务..."; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; rm -f "$PROJECT_DIR/backend.pid" "$PROJECT_DIR/frontend.pid"; exit 0' INT

wait $BACKEND_PID $FRONTEND_PID

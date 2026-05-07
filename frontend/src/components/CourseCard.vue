<template>
  <router-link :to="`/courses/${course.id}`" class="course-card">
    <div class="course-cover">
      <el-image
        :src="course.coverUrl || defaultCover"
        :preview-src-list="[course.coverUrl || defaultCover]"
        fit="cover"
        lazy
      >
        <template #placeholder>
          <div class="placeholder">
            <el-icon :size="32"><Picture /></el-icon>
          </div>
        </template>
      </el-image>
      <div v-if="course.price === 0" class="price-tag free">免费</div>
      <div v-else class="price-tag paid">¥{{ course.price }}</div>
    </div>
    <div class="course-info">
      <h3 class="course-title">{{ course.title }}</h3>
      <p class="course-desc">{{ course.description }}</p>
      <div class="course-meta">
        <span v-if="course.instructor" class="meta-item">
          <el-avatar :size="20" :src="course.instructor.avatar">
            <el-icon :size="14"><User /></el-icon>
          </el-avatar>
          {{ course.instructor.username }}
        </span>
        <span class="meta-item">
          <el-icon><VideoCamera /></el-icon>
          {{ course._count?.chapters || 0 }} 章节
        </span>
        <span class="meta-item">
          <el-icon><User /></el-icon>
          {{ course.studentCount }} 人学习
        </span>
        <span v-if="course.rating > 0" class="meta-item rating">
          <el-icon><Star /></el-icon>
          {{ course.rating }}
        </span>
      </div>
    </div>
  </router-link>
</template>

<script setup lang="ts">
import type { Course } from '@/types'

defineProps<{
  course: Course
}>()

const defaultCover = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=online%20education%20course%20cover%20abstract%20design&image_size=landscape_16_9'
</script>

<style lang="scss" scoped>
.course-card {
  display: block;
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  transition: all 0.3s;
  text-decoration: none;
  cursor: pointer;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);

    .course-title {
      color: #409eff;
    }
  }
}

.course-cover {
  position: relative;
  height: 160px;
  overflow: hidden;

  :deep(.el-image) {
    width: 100%;
    height: 100%;
  }

  .placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
  }

  .price-tag {
    position: absolute;
    left: 12px;
    bottom: 12px;
    padding: 4px 10px;
    border-radius: 4px;
    font-size: 13px;
    font-weight: 600;

    &.free {
      background: rgba(103, 194, 58, 0.9);
      color: #fff;
    }

    &.paid {
      background: rgba(245, 108, 108, 0.9);
      color: #fff;
    }
  }
}

.course-info {
  padding: 16px;
}

.course-title {
  font-size: 15px;
  font-weight: 500;
  color: #303133;
  margin: 0 0 8px 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.5;
  transition: color 0.3s;
}

.course-desc {
  font-size: 13px;
  color: #909399;
  margin: 0 0 12px 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.5;
}

.course-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;

  .meta-item {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    color: #909399;

    .el-icon {
      color: #c0c4cc;
    }

    .el-avatar {
      background: #f5f7fa;
    }

    &.rating {
      color: #f59e0b;

      .el-icon {
        color: #f59e0b;
      }
    }
  }
}
</style>

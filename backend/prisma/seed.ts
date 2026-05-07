import { PrismaClient, Role, CourseStatus, Difficulty, LessonType } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('开始播种数据...');

  const hashedPassword = await bcrypt.hash('123456', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@example.com',
      password: hashedPassword,
      role: Role.ADMIN,
      balance: 0,
    },
  });
  console.log('管理员创建:', admin.email);

  const instructors = await Promise.all([
    prisma.user.upsert({
      where: { email: 'instructor1@example.com' },
      update: {},
      create: {
        username: '张教授',
        email: 'instructor1@example.com',
        password: hashedPassword,
        role: Role.INSTRUCTOR,
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20male%20teacher%20portrait%20avatar&image_size=square',
        balance: 0,
      },
    }),
    prisma.user.upsert({
      where: { email: 'instructor2@example.com' },
      update: {},
      create: {
        username: '李老师',
        email: 'instructor2@example.com',
        password: hashedPassword,
        role: Role.INSTRUCTOR,
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20female%20teacher%20portrait%20avatar&image_size=square',
        balance: 0,
      },
    }),
  ]);
  console.log('讲师创建:', instructors.map(i => i.username));

  const students = await Promise.all([
    prisma.user.upsert({
      where: { email: 'student1@example.com' },
      update: {},
      create: {
        username: '小明',
        email: 'student1@example.com',
        password: hashedPassword,
        role: Role.STUDENT,
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=young%20male%20student%20avatar%20portrait&image_size=square',
        balance: 2000,
      },
    }),
    prisma.user.upsert({
      where: { email: 'student2@example.com' },
      update: {},
      create: {
        username: '小红',
        email: 'student2@example.com',
        password: hashedPassword,
        role: Role.STUDENT,
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=young%20female%20student%20avatar%20portrait&image_size=square',
        balance: 1500,
      },
    }),
    prisma.user.upsert({
      where: { email: 'student3@example.com' },
      update: {},
      create: {
        username: '小华',
        email: 'student3@example.com',
        password: hashedPassword,
        role: Role.STUDENT,
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=young%20male%20student%20learning%20avatar&image_size=square',
        balance: 3000,
      },
    }),
    prisma.user.upsert({
      where: { email: 'student4@example.com' },
      update: {},
      create: {
        username: '小李',
        email: 'student4@example.com',
        password: hashedPassword,
        role: Role.STUDENT,
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=young%20adult%20learning%20tech%20avatar&image_size=square',
        balance: 800,
      },
    }),
    prisma.user.upsert({
      where: { email: 'student5@example.com' },
      update: {},
      create: {
        username: '小王',
        email: 'student5@example.com',
        password: hashedPassword,
        role: Role.STUDENT,
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20young%20person%20avatar&image_size=square',
        balance: 5000,
      },
    }),
  ]);
  console.log('学员创建:', students.map(s => s.username));

  const categories = await Promise.all([
    prisma.category.upsert({
      where: { name: '编程开发' },
      update: {},
      create: {
        name: '编程开发',
        description: '学习各种编程语言和开发技术',
        icon: '💻',
        sortOrder: 1,
      },
    }),
    prisma.category.upsert({
      where: { name: '数据分析' },
      update: {},
      create: {
        name: '数据分析',
        description: '数据科学、机器学习、统计分析',
        icon: '📊',
        sortOrder: 2,
      },
    }),
    prisma.category.upsert({
      where: { name: '设计创意' },
      update: {},
      create: {
        name: '设计创意',
        description: 'UI/UX设计、图形设计、创意设计',
        icon: '🎨',
        sortOrder: 3,
      },
    }),
  ]);
  console.log('分类创建:', categories.map(c => c.name));

  const coursesData = [
    {
      title: 'Vue3 从入门到精通',
      description: '全面学习 Vue3 最新特性，包括 Composition API、TypeScript 集成、Pinia 状态管理、Vue Router 等核心技术。通过实战项目掌握现代前端开发。',
      coverUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Vue3%20javascript%20framework%20course%20cover%20modern%20tech&image_size=landscape_16_9',
      categoryId: categories[0].id,
      difficulty: Difficulty.BEGINNER,
      price: 299,
      instructorId: instructors[0].id,
      studentCount: 3,
      rating: 4.8,
      reviewCount: 2,
      isFeatured: true,
      sortOrder: 1,
      status: CourseStatus.PUBLISHED,
      chapters: [
        {
          title: '第一章：Vue3 基础入门',
          sortOrder: 1,
          lessons: [
            { title: '1.1 Vue3 简介与环境搭建', type: LessonType.VIDEO, videoUrl: 'https://example.com/vue3-intro.mp4', isFree: true, duration: 1800, sortOrder: 1 },
            { title: '1.2 创建第一个 Vue 应用', type: LessonType.VIDEO, videoUrl: 'https://example.com/vue3-first-app.mp4', isFree: true, duration: 2400, sortOrder: 2 },
            { title: '章节测验', type: LessonType.QUIZ, sortOrder: 3 },
          ],
        },
        {
          title: '第二章：响应式基础',
          sortOrder: 2,
          lessons: [
            { title: '2.1 响应式数据 ref', type: LessonType.VIDEO, videoUrl: 'https://example.com/vue3-ref.mp4', isFree: false, duration: 2100, sortOrder: 1 },
            { title: '2.2 响应式对象 reactive', type: LessonType.VIDEO, videoUrl: 'https://example.com/vue3-reactive.mp4', isFree: false, duration: 1950, sortOrder: 2 },
          ],
        },
        {
          title: '第三章：组件开发',
          sortOrder: 3,
          lessons: [
            { title: '3.1 组件基础与 Props', type: LessonType.VIDEO, videoUrl: 'https://example.com/vue3-components.mp4', isFree: false, duration: 2700, sortOrder: 1 },
            { title: '3.2 组件事件与 v-model', type: LessonType.DOCUMENT, documentContent: '<h2>组件事件</h2><p>Vue3 中的组件事件使用 emit 来触发...</p>', isFree: false, duration: 0, sortOrder: 2 },
            { title: '章节测验', type: LessonType.QUIZ, sortOrder: 3 },
          ],
        },
      ],
    },
    {
      title: 'TypeScript 实战指南',
      description: '深入理解 TypeScript 类型系统，从基础到高级特性，结合实战项目提升代码质量和开发效率。',
      coverUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=TypeScript%20programming%20course%20cover%20blue%20theme&image_size=landscape_16_9',
      categoryId: categories[0].id,
      difficulty: Difficulty.INTERMEDIATE,
      price: 199,
      instructorId: instructors[0].id,
      studentCount: 2,
      rating: 4.5,
      reviewCount: 1,
      isFeatured: true,
      sortOrder: 2,
      status: CourseStatus.PUBLISHED,
      chapters: [
        {
          title: '第一章：TypeScript 入门',
          sortOrder: 1,
          lessons: [
            { title: '1.1 为什么使用 TypeScript', type: LessonType.VIDEO, videoUrl: 'https://example.com/ts-intro.mp4', isFree: true, duration: 1500, sortOrder: 1 },
            { title: '1.2 环境配置', type: LessonType.DOCUMENT, documentContent: '<h2>环境配置</h2><p>安装 TypeScript：npm install -g typescript</p>', isFree: true, duration: 0, sortOrder: 2 },
          ],
        },
        {
          title: '第二章：基础类型',
          sortOrder: 2,
          lessons: [
            { title: '2.1 基本类型详解', type: LessonType.VIDEO, videoUrl: 'https://example.com/ts-types.mp4', isFree: false, duration: 2400, sortOrder: 1 },
            { title: '章节测验', type: LessonType.QUIZ, sortOrder: 2 },
          ],
        },
      ],
    },
    {
      title: 'Node.js 后端开发实战',
      description: '学习使用 Node.js 构建高性能后端服务，掌握 Express 框架、数据库操作、API 设计等核心技能。',
      coverUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Nodejs%20backend%20server%20course%20cover%20green%20theme&image_size=landscape_16_9',
      categoryId: categories[0].id,
      difficulty: Difficulty.INTERMEDIATE,
      price: 0,
      instructorId: instructors[1].id,
      studentCount: 5,
      rating: 4.9,
      reviewCount: 3,
      isFeatured: false,
      sortOrder: 3,
      status: CourseStatus.PUBLISHED,
      chapters: [
        {
          title: '第一章：Node.js 基础',
          sortOrder: 1,
          lessons: [
            { title: '1.1 Node.js 简介', type: LessonType.VIDEO, videoUrl: 'https://example.com/node-intro.mp4', isFree: true, duration: 1200, sortOrder: 1 },
            { title: '1.2 第一个 Node 程序', type: LessonType.VIDEO, videoUrl: 'https://example.com/node-hello.mp4', isFree: true, duration: 1800, sortOrder: 2 },
            { title: '章节测验', type: LessonType.QUIZ, sortOrder: 3 },
          ],
        },
        {
          title: '第二章：Express 框架',
          sortOrder: 2,
          lessons: [
            { title: '2.1 Express 入门', type: LessonType.VIDEO, videoUrl: 'https://example.com/express-intro.mp4', isFree: true, duration: 2100, sortOrder: 1 },
            { title: '2.2 路由与中间件', type: LessonType.DOCUMENT, documentContent: '<h2>Express 路由</h2><p>app.get, app.post 等方法...</p>', isFree: true, duration: 0, sortOrder: 2 },
          ],
        },
        {
          title: '第三章：数据库操作',
          sortOrder: 3,
          lessons: [
            { title: '3.1 MongoDB 基础', type: LessonType.VIDEO, videoUrl: 'https://example.com/mongodb-intro.mp4', isFree: true, duration: 2400, sortOrder: 1 },
            { title: '3.2 Mongoose ODM', type: LessonType.VIDEO, videoUrl: 'https://example.com/mongoose.mp4', isFree: true, duration: 2700, sortOrder: 2 },
            { title: '章节测验', type: LessonType.QUIZ, sortOrder: 3 },
          ],
        },
      ],
    },
    {
      title: 'Python 数据分析',
      description: '使用 Python 进行数据分析，学习 Pandas、NumPy、Matplotlib 等核心库，掌握数据清洗、分析和可视化技能。',
      coverUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Python%20data%20analysis%20course%20cover%20charts%20graphs&image_size=landscape_16_9',
      categoryId: categories[1].id,
      difficulty: Difficulty.BEGINNER,
      price: 399,
      instructorId: instructors[1].id,
      studentCount: 4,
      rating: 4.7,
      reviewCount: 2,
      isFeatured: true,
      sortOrder: 1,
      status: CourseStatus.PUBLISHED,
      chapters: [
        {
          title: '第一章：Python 基础回顾',
          sortOrder: 1,
          lessons: [
            { title: '1.1 Python 语法快速回顾', type: LessonType.VIDEO, videoUrl: 'https://example.com/python-review.mp4', isFree: true, duration: 1800, sortOrder: 1 },
            { title: '章节测验', type: LessonType.QUIZ, sortOrder: 2 },
          ],
        },
        {
          title: '第二章：NumPy 数值计算',
          sortOrder: 2,
          lessons: [
            { title: '2.1 NumPy 数组基础', type: LessonType.VIDEO, videoUrl: 'https://example.com/numpy-arrays.mp4', isFree: false, duration: 2400, sortOrder: 1 },
            { title: '2.2 NumPy 高级操作', type: LessonType.DOCUMENT, documentContent: '<h2>NumPy 高级操作</h2><p>广播、切片、聚合等...</p>', isFree: false, duration: 0, sortOrder: 2 },
          ],
        },
        {
          title: '第三章：Pandas 数据处理',
          sortOrder: 3,
          lessons: [
            { title: '3.1 Pandas Series 与 DataFrame', type: LessonType.VIDEO, videoUrl: 'https://example.com/pandas-basics.mp4', isFree: false, duration: 2700, sortOrder: 1 },
            { title: '3.2 数据清洗技巧', type: LessonType.VIDEO, videoUrl: 'https://example.com/data-cleaning.mp4', isFree: false, duration: 3000, sortOrder: 2 },
            { title: '章节测验', type: LessonType.QUIZ, sortOrder: 3 },
          ],
        },
      ],
    },
    {
      title: '机器学习入门',
      description: '从零开始学习机器学习，掌握监督学习、非监督学习、模型评估等核心概念，使用 Scikit-learn 实现实际项目。',
      coverUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=machine%20learning%20ai%20course%20cover%20neural%20network%20visualization&image_size=landscape_16_9',
      categoryId: categories[1].id,
      difficulty: Difficulty.ADVANCED,
      price: 599,
      instructorId: instructors[0].id,
      studentCount: 1,
      rating: 4.6,
      reviewCount: 1,
      isFeatured: false,
      sortOrder: 2,
      status: CourseStatus.PUBLISHED,
      chapters: [
        {
          title: '第一章：机器学习概述',
          sortOrder: 1,
          lessons: [
            { title: '1.1 什么是机器学习', type: LessonType.VIDEO, videoUrl: 'https://example.com/ml-intro.mp4', isFree: true, duration: 1500, sortOrder: 1 },
            { title: '1.2 机器学习分类', type: LessonType.DOCUMENT, documentContent: '<h2>机器学习类型</h2><p>监督学习、非监督学习、强化学习...</p>', isFree: true, duration: 0, sortOrder: 2 },
          ],
        },
        {
          title: '第二章：线性回归',
          sortOrder: 2,
          lessons: [
            { title: '2.1 线性回归原理', type: LessonType.VIDEO, videoUrl: 'https://example.com/linear-regression.mp4', isFree: false, duration: 2400, sortOrder: 1 },
            { title: '章节测验', type: LessonType.QUIZ, sortOrder: 2 },
          ],
        },
      ],
    },
    {
      title: 'Figma UI 设计实战',
      description: '使用 Figma 进行现代 UI/UX 设计，学习设计系统、组件化设计、原型交互等专业技能。',
      coverUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Figma%20UI%20UX%20design%20course%20cover%20interface%20mockup&image_size=landscape_16_9',
      categoryId: categories[2].id,
      difficulty: Difficulty.BEGINNER,
      price: 0,
      instructorId: instructors[1].id,
      studentCount: 3,
      rating: 4.8,
      reviewCount: 2,
      isFeatured: true,
      sortOrder: 1,
      status: CourseStatus.PUBLISHED,
      chapters: [
        {
          title: '第一章：Figma 入门',
          sortOrder: 1,
          lessons: [
            { title: '1.1 Figma 界面介绍', type: LessonType.VIDEO, videoUrl: 'https://example.com/figma-intro.mp4', isFree: true, duration: 1800, sortOrder: 1 },
            { title: '1.2 基础工具使用', type: LessonType.VIDEO, videoUrl: 'https://example.com/figma-tools.mp4', isFree: true, duration: 2100, sortOrder: 2 },
            { title: '章节测验', type: LessonType.QUIZ, sortOrder: 3 },
          ],
        },
        {
          title: '第二章：组件与样式',
          sortOrder: 2,
          lessons: [
            { title: '2.1 组件化设计', type: LessonType.VIDEO, videoUrl: 'https://example.com/figma-components.mp4', isFree: true, duration: 2400, sortOrder: 1 },
            { title: '2.2 样式系统', type: LessonType.DOCUMENT, documentContent: '<h2>Figma 样式</h2><p>颜色、文字、效果样式的使用...</p>', isFree: true, duration: 0, sortOrder: 2 },
          ],
        },
        {
          title: '第三章：原型与交互',
          sortOrder: 3,
          lessons: [
            { title: '3.1 原型设计', type: LessonType.VIDEO, videoUrl: 'https://example.com/figma-prototyping.mp4', isFree: true, duration: 2700, sortOrder: 1 },
            { title: '3.2 交互动效', type: LessonType.VIDEO, videoUrl: 'https://example.com/figma-animation.mp4', isFree: true, duration: 2400, sortOrder: 2 },
            { title: '章节测验', type: LessonType.QUIZ, sortOrder: 3 },
          ],
        },
      ],
    },
  ];

  const createdCourses = [];

  for (const courseData of coursesData) {
    const { chapters, ...courseInfo } = courseData;
    
    const existingCourse = await prisma.course.findFirst({
      where: { title: courseInfo.title },
    });

    if (existingCourse) {
      console.log('课程已存在:', courseInfo.title);
      createdCourses.push(existingCourse);
      continue;
    }

    const course = await prisma.course.create({
      data: courseInfo,
    });
    console.log('创建课程:', course.title);

    for (const chapterData of chapters) {
      const { lessons, ...chapterInfo } = chapterData;
      
      const chapter = await prisma.chapter.create({
        data: {
          ...chapterInfo,
          courseId: course.id,
        },
      });
      console.log('  创建章节:', chapter.title);

      for (const lessonData of lessons) {
        const lesson = await prisma.lesson.create({
          data: {
            ...lessonData,
            chapterId: chapter.id,
          },
        });
        console.log('    创建课时:', lesson.title);

        if (lesson.type === LessonType.QUIZ) {
          await prisma.quizQuestion.createMany({
            data: [
              {
                lessonId: lesson.id,
                question: '以下哪个是正确的说法？',
                optionA: '选项A是正确的',
                optionB: '选项B是正确的',
                optionC: '选项C是正确的',
                optionD: '选项D是正确的',
                correctAnswer: 'A',
                explanation: '这是题目的详细解析，帮助理解为什么选择A选项。',
                sortOrder: 1,
              },
              {
                lessonId: lesson.id,
                question: '关于本章节内容，以下描述正确的是？',
                optionA: '描述A',
                optionB: '描述B',
                optionC: '描述C',
                optionD: '描述D',
                correctAnswer: 'B',
                explanation: '详细解析：B选项是本章节重点内容。',
                sortOrder: 2,
              },
            ],
          });
          console.log('      创建测验题目: 2道');
        }
      }
    }

    createdCourses.push(course);
  }

  console.log('创建学习路径...');

  const learningPaths = [
    {
      name: '全栈前端工程师',
      description: '从 Vue3 基础到实战，结合 TypeScript 和 Node.js，打造完整的前端开发技能体系。',
      coverUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fullstack%20developer%20learning%20path%20cover%20tech%20stack&image_size=landscape_16_9',
      isFeatured: true,
      sortOrder: 1,
      courseTitles: ['Vue3 从入门到精通', 'TypeScript 实战指南', 'Node.js 后端开发实战'],
    },
    {
      name: '数据科学家之路',
      description: '从 Python 基础到机器学习，掌握数据分析和 AI 开发的核心技能。',
      coverUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=data%20scientist%20learning%20path%20cover%20charts%20ai&image_size=landscape_16_9',
      isFeatured: true,
      sortOrder: 2,
      courseTitles: ['Python 数据分析', '机器学习入门'],
    },
  ];

  for (const pathData of learningPaths) {
    const { courseTitles, ...pathInfo } = pathData;
    
    const existingPath = await prisma.learningPath.findFirst({
      where: { name: pathInfo.name },
    });

    if (existingPath) {
      console.log('学习路径已存在:', pathInfo.name);
      continue;
    }

    const path = await prisma.learningPath.create({
      data: pathInfo,
    });
    console.log('创建学习路径:', path.name);

    for (let i = 0; i < courseTitles.length; i++) {
      const course = createdCourses.find(c => c.title === courseTitles[i]);
      if (course) {
        await prisma.pathCourse.create({
          data: {
            pathId: path.id,
            courseId: course.id,
            sortOrder: i + 1,
          },
        });
        console.log('  关联课程:', course.title);
      }
    }
  }

  console.log('创建学员报名和进度...');

  const enrollmentsData = [
    {
      student: students[0],
      courses: [
        { course: createdCourses[0], progress: 75, completed: false },
        { course: createdCourses[2], progress: 100, completed: true },
      ],
    },
    {
      student: students[1],
      courses: [
        { course: createdCourses[3], progress: 50, completed: false },
        { course: createdCourses[5], progress: 100, completed: true },
      ],
    },
    {
      student: students[2],
      courses: [
        { course: createdCourses[1], progress: 100, completed: true },
        { course: createdCourses[3], progress: 30, completed: false },
      ],
    },
    {
      student: students[3],
      courses: [
        { course: createdCourses[4], progress: 100, completed: true },
      ],
    },
    {
      student: students[4],
      courses: [
        { course: createdCourses[0], progress: 100, completed: true },
        { course: createdCourses[2], progress: 50, completed: false },
        { course: createdCourses[5], progress: 80, completed: false },
      ],
    },
  ];

  for (const enrollData of enrollmentsData) {
    for (const courseData of enrollData.courses) {
      const existingEnrollment = await prisma.enrollment.findUnique({
        where: {
          userId_courseId: {
            userId: enrollData.student.id,
            courseId: courseData.course.id,
          },
        },
      });

      if (existingEnrollment) {
        console.log('报名已存在:', enrollData.student.username, '-', courseData.course.title);
        continue;
      }

      await prisma.enrollment.create({
        data: {
          userId: enrollData.student.id,
          courseId: courseData.course.id,
          progress: courseData.progress,
          completedAt: courseData.completed ? new Date() : null,
        },
      });
      console.log('创建报名:', enrollData.student.username, '-', courseData.course.title, '(进度:', courseData.progress + '%)');

      if (courseData.completed) {
        await prisma.certificate.create({
          data: {
            userId: enrollData.student.id,
            courseId: courseData.course.id,
            certificateType: 'COURSE',
            certificateNo: `CERT-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
          },
        });
        console.log('  颁发证书');
      }
    }
  }

  console.log('创建学员评价...');

  const reviewsData = [
    {
      student: students[0],
      course: createdCourses[2],
      rating: 5,
      comment: '课程内容非常详细，讲解清晰易懂，实战项目很有价值！推荐给所有想学 Node.js 的同学。',
    },
    {
      student: students[0],
      course: createdCourses[0],
      rating: 5,
      comment: 'Vue3 讲得很透彻，从基础到实战都有覆盖，老师很专业。',
    },
    {
      student: students[1],
      course: createdCourses[5],
      rating: 4,
      comment: 'Figma 设计课程很棒，学到了很多实用的技巧，希望能有更多进阶内容。',
    },
    {
      student: students[2],
      course: createdCourses[1],
      rating: 5,
      comment: 'TypeScript 课程让我对类型系统有了更深的理解，强烈推荐！',
    },
    {
      student: students[3],
      course: createdCourses[4],
      rating: 4,
      comment: '机器学习入门课程概念讲得清楚，但希望能有更多实战代码。',
    },
    {
      student: students[4],
      course: createdCourses[0],
      rating: 5,
      comment: 'Vue3 课程质量很高，跟着老师一步步做项目，收获很大！',
    },
  ];

  for (const reviewData of reviewsData) {
    const existingReview = await prisma.review.findUnique({
      where: {
        userId_courseId: {
          userId: reviewData.student.id,
          courseId: reviewData.course.id,
        },
      },
    });

    if (existingReview) {
      console.log('评价已存在:', reviewData.student.username, '-', reviewData.course.title);
      continue;
    }

    await prisma.review.create({
      data: {
        userId: reviewData.student.id,
        courseId: reviewData.course.id,
        rating: reviewData.rating,
        comment: reviewData.comment,
      },
    });
    console.log('创建评价:', reviewData.student.username, '-', reviewData.course.title, '(评分:', reviewData.rating + ')');
  }

  console.log('创建交易记录...');

  const transactionsData = [
    { student: students[0], type: 'RECHARGE', amount: 1000, description: '账户充值' },
    { student: students[0], type: 'PURCHASE', amount: -299, description: `购买课程: ${createdCourses[0].title}` },
    { student: students[1], type: 'RECHARGE', amount: 2000, description: '账户充值' },
    { student: students[1], type: 'PURCHASE', amount: -399, description: `购买课程: ${createdCourses[3].title}` },
    { student: students[2], type: 'RECHARGE', amount: 3000, description: '账户充值' },
    { student: students[2], type: 'PURCHASE', amount: -199, description: `购买课程: ${createdCourses[1].title}` },
    { student: students[2], type: 'PURCHASE', amount: -399, description: `购买课程: ${createdCourses[3].title}` },
    { student: students[4], type: 'RECHARGE', amount: 5000, description: '账户充值' },
    { student: students[4], type: 'PURCHASE', amount: -299, description: `购买课程: ${createdCourses[0].title}` },
  ];

  for (const txData of transactionsData) {
    await prisma.transaction.create({
      data: {
        userId: txData.student.id,
        type: txData.type,
        amount: txData.amount,
        description: txData.description,
      },
    });
  }
  console.log('创建交易记录:', transactionsData.length, '条');

  console.log('\n✨ 数据播种完成！');
  console.log('\n========================================');
  console.log('默认账号信息：');
  console.log('========================================');
  console.log('管理员:');
  console.log('  邮箱: admin@example.com');
  console.log('  密码: 123456');
  console.log('\n讲师:');
  console.log('  张教授: instructor1@example.com / 123456');
  console.log('  李老师: instructor2@example.com / 123456');
  console.log('\n学员:');
  students.forEach(s => {
    console.log(`  ${s.username}: ${s.email} / 123456 (余额: ${s.balance})`);
  });
  console.log('\n分类:', categories.map(c => c.name).join(', '));
  console.log('课程:', createdCourses.length, '门');
  console.log('========================================');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

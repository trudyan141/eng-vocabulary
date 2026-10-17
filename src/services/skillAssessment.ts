import { learningStorage } from '@/lib/cloud/storage';
import {
  CEFRLevel,
  SkillProfile,
  ListeningQuestion,
  SpeakingTask,
  LearningRoadmap,
  RoadmapWeek,
} from '@/types/skills';

export const CEFR_LEVELS: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

// Listening Placement Question Bank
export const LISTENING_QUESTIONS: ListeningQuestion[] = [
  // A1 Questions
  {
    id: 'l_a1_1',
    level: 'A1',
    type: 'select',
    audioText: 'The weather today is warm and sunny, perfect for a walk in the park.',
    question: 'How is the weather today?',
    options: ['Rainy and cold', 'Warm and sunny', 'Snowy and windy', 'Cloudy and dark'],
    correctAnswer: 1,
    explanation: 'Speaker nói rõ "The weather today is warm and sunny".',
  },
  {
    id: 'l_a1_2',
    level: 'A1',
    type: 'dictation',
    audioText: 'I would like to drink a cup of coffee please.',
    question: 'Điền từ còn thiếu vào chỗ trống: "I would like to drink a ___ of coffee please."',
    options: ['glass', 'bottle', 'cup', 'bowl'],
    correctAnswer: 2,
    explanation: 'Từ trong audio là "cup of coffee".',
  },

  // A2 Questions
  {
    id: 'l_a2_1',
    level: 'A2',
    type: 'comprehension',
    audioText: 'Yesterday I went to the supermarket to buy vegetables, but it was closed, so I had to order food online.',
    question: 'Why did the speaker order food online?',
    options: [
      'They were too lazy to go out',
      'The supermarket was closed',
      'Online food was cheaper',
      'They wanted pizza',
    ],
    correctAnswer: 1,
    explanation: '"...but it was closed, so I had to order food online."',
  },
  {
    id: 'l_a2_2',
    level: 'A2',
    type: 'select',
    audioText: 'My train departs at quarter past seven tomorrow morning from platform number four.',
    question: 'What time does the train leave?',
    options: ['6:45 AM', '7:15 AM', '7:45 AM', '7:04 AM'],
    correctAnswer: 1,
    explanation: '"Quarter past seven" tương ứng với 7:15 sáng.',
  },

  // B1 Questions
  {
    id: 'l_b1_1',
    level: 'B1',
    type: 'connected_speech',
    audioText: 'Would you mind turning down the music a little bit? I am trying to focus on my exam revision.',
    question: 'What is the speaker requesting the listener to do?',
    options: [
      'Turn off the lights',
      'Lower the volume of the music',
      'Help with their revision',
      'Change the song',
    ],
    correctAnswer: 1,
    explanation: '"Turning down the music" nghĩa là vặn nhỏ âm lượng.',
  },
  {
    id: 'l_b1_2',
    level: 'B1',
    type: 'comprehension',
    audioText: 'Although the new smartphone has an impressive battery life and a sharp display, its high price tag makes it difficult to recommend to average consumers.',
    question: 'What is the main drawback of the smartphone according to the speaker?',
    options: ['Poor battery performance', 'Unclear screen display', 'Its expensive cost', 'Complicated operating system'],
    correctAnswer: 2,
    explanation: '"its high price tag makes it difficult to recommend" nhấn mạnh giá cả đắt đỏ.',
  },

  // B2 Questions
  {
    id: 'l_b2_1',
    level: 'B2',
    type: 'connected_speech',
    audioText: "Had I known about the severe traffic congestion on the highway beforehand, I would've taken the subway instead.",
    question: 'What did the speaker actually do?',
    options: [
      'They took the subway as planned',
      'They got caught in highway traffic because they did not know beforehand',
      'They checked the traffic app and stayed home',
      'They arrived early at work',
    ],
    correctAnswer: 1,
    explanation: 'Cấu trúc điều kiện đảo ngữ: người nói không biết trước nên đã đi đường cao tốc và bị kẹt xe.',
  },
  {
    id: 'l_b2_2',
    level: 'B2',
    type: 'comprehension',
    audioText: 'Sustainable urban development is not solely about planting more trees; it fundamentally requires restructuring public transit, reducing industrial waste, and incentivizing energy-efficient architecture.',
    question: 'Which of the following is NOT mentioned as a core requirement for sustainable urban development?',
    options: [
      'Restructuring public transit',
      'Banning all personal vehicles completely',
      'Reducing industrial waste',
      'Incentivizing energy-efficient architecture',
    ],
    correctAnswer: 1,
    explanation: 'Speaker nói về tái cấu trúc giao thông công cộng, không hề đề cập đến việc cấm hoàn toàn xe cá nhân.',
  },

  // C1 Questions
  {
    id: 'l_c1_1',
    level: 'C1',
    type: 'comprehension',
    audioText: "The author's ostensibly objective analysis subtly betrays an underlying skepticism regarding the efficacy of rapid artificial intelligence adoption across secondary education curricula.",
    question: "What is the speaker's assessment of the author's true stance?",
    options: [
      'The author is completely neutral and unbiased',
      'The author harbors covert doubts despite appearing impartial',
      'The author enthusiastically endorses educational AI tools',
      'The author advocates for the elimination of secondary curricula',
    ],
    correctAnswer: 1,
    explanation: '"ostensibly objective... subtly betrays an underlying skepticism" nghĩa là bề ngoài có vẻ khách quan nhưng ngầm thể hiện sự hoài nghi.',
  },
];

// Speaking Placement Tasks
export const SPEAKING_TASKS: SpeakingTask[] = [
  {
    id: 's_task_1',
    level: 'A1',
    taskType: 'self_intro',
    prompt: 'Hãy giới thiệu ngắn gọn về bản thân: tên, nghề nghiệp/học tập, và sở thích yêu thích của bạn bằng tiếng Anh.',
    helperKeywords: ['My name is...', 'I am a...', 'In my free time, I enjoy...'],
    prepSeconds: 15,
    speakSeconds: 45,
  },
  {
    id: 's_task_2',
    level: 'A2',
    taskType: 'picture_desc',
    prompt: 'Mô tả thói quen hàng ngày của bạn vào buổi sáng và giải thích tại sao thói quen đó quan trọng với bạn.',
    helperKeywords: ['Every morning', 'First, I usually...', 'It helps me feel...', 'Because...'],
    prepSeconds: 20,
    speakSeconds: 60,
  },
  {
    id: 's_task_3',
    level: 'B1',
    taskType: 'story_telling',
    prompt: 'Kể về một kỷ niệm đáng nhớ hoặc một chuyến đi thú vị mà bạn từng trải qua. Bạn đã học được điều gì từ chuyến đi đó?',
    helperKeywords: ['A memorable experience was...', 'At first...', 'Fortunately...', 'Looking back...'],
    prepSeconds: 25,
    speakSeconds: 75,
  },
  {
    id: 's_task_4',
    level: 'B2',
    taskType: 'opinion',
    prompt: 'Nêu quan điểm của bạn về việc học tiếng Anh với trí tuệ nhân tạo (AI): Những ưu điểm lớn nhất và nhược điểm tiềm ẩn là gì?',
    helperKeywords: ['From my perspective', 'On the one hand...', 'Conversely...', 'Ultimately...'],
    prepSeconds: 30,
    speakSeconds: 90,
  },
];

const STORAGE_KEY_PROFILE = 'coach_skill_profile';
const STORAGE_KEY_ROADMAP = 'coach_learning_roadmap';

export function getStoredSkillProfile(): SkillProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = learningStorage.getItem(STORAGE_KEY_PROFILE);
    if (!raw) return null;
    return JSON.parse(raw) as SkillProfile;
  } catch {
    return null;
  }
}

export function saveSkillProfile(profile: SkillProfile): void {
  if (typeof window === 'undefined') return;
  try {
    learningStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(profile));
  } catch (err) {
    console.error('Failed to save skill profile:', err);
  }
}

export function getStoredRoadmap(): LearningRoadmap | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = learningStorage.getItem(STORAGE_KEY_ROADMAP);
    if (!raw) return null;
    return JSON.parse(raw) as LearningRoadmap;
  } catch {
    return null;
  }
}

export function saveRoadmap(roadmap: LearningRoadmap): void {
  if (typeof window === 'undefined') return;
  try {
    learningStorage.setItem(STORAGE_KEY_ROADMAP, JSON.stringify(roadmap));
  } catch (err) {
    console.error('Failed to save roadmap:', err);
  }
}

// Generate default structured 8-week roadmap based on assessed profile
export function generateDefaultRoadmap(profile: SkillProfile): LearningRoadmap {
  const targetListening: CEFRLevel = profile.listeningLevel === 'C1' ? 'C2' : profile.listeningLevel === 'B2' ? 'C1' : 'B2';
  const targetSpeaking: CEFRLevel = profile.speakingLevel === 'B1' ? 'B2' : profile.speakingLevel === 'A2' ? 'B1' : 'B2';

  const weeks: RoadmapWeek[] = [
    {
      weekNumber: 1,
      theme: 'Phá vỡ rào cản Phát âm & Kích hoạt Từ vựng Thụ động',
      focus: 'Connected Speech & Lexical Chunks',
      unlocked: true,
      completedExercises: [],
      exercises: [
        {
          id: 'w1_ex1',
          type: 'connected_speech',
          title: 'Connected Speech Trainer: Nối âm cơ bản',
          skill: 'listening',
          targetSubSkill: 'Luyện bắt kịp âm nuốt (elision) & nối âm (linking)',
          difficulty: profile.listeningLevel,
          estimatedMinutes: 15,
          description: 'Nghe đoạn hội thoại tốc độ native, phát hiện các cụm nối âm và gõ lại chính xác.',
        },
        {
          id: 'w1_ex2',
          type: 'vocab_activator',
          title: 'Vocabulary Activator: Biến từ vựng thụ động thành chủ động',
          skill: 'speaking',
          targetSubSkill: 'Active retrieval dưới áp lực 60 giây',
          difficulty: profile.speakingLevel,
          estimatedMinutes: 20,
          description: 'Rút 5 từ trong kho từ vựng đã lưu, đặt câu nói hoàn chỉnh mô tả một chủ đề quen thuộc.',
        },
        {
          id: 'w1_ex3',
          type: 'speed_listener',
          title: 'Speed Listener: Thử thách 0.8x → 1.0x → 1.25x',
          skill: 'listening',
          targetSubSkill: 'Tăng tốc độ xử lý âm thanh trong não bộ',
          difficulty: profile.listeningLevel,
          estimatedMinutes: 15,
          description: 'Nghe cùng một đoạn tin tức với 3 cấp tốc độ tăng dần và trả lời câu hỏi nắm ý.',
        },
      ],
    },
    {
      weekNumber: 2,
      theme: 'Luyện phản xạ Shadowing & Kỹ thuật 4-3-2',
      focus: 'Fluency & Rhythm Intonation',
      unlocked: false,
      completedExercises: [],
      exercises: [
        {
          id: 'w2_ex1',
          type: 'shadow_master',
          title: 'Shadow Master: Bắt chước nhịp điệu Native Speaker',
          skill: 'speaking',
          targetSubSkill: 'Ngữ điệu, ngắt nghỉ tự nhiên & trọng âm câu',
          difficulty: profile.speakingLevel,
          estimatedMinutes: 20,
          description: 'Nghe và nói đuổi đồng thời theo audio native speaker với độ trễ 0.5 giây.',
        },
        {
          id: 'w2_ex2',
          type: 'speaking_sprint_432',
          title: '4-3-2 Speaking Sprint: Nói lưu loát không ngập ngừng',
          skill: 'speaking',
          targetSubSkill: 'Tăng tốc độ trích xuất từ vựng và ngữ pháp',
          difficulty: profile.speakingLevel,
          estimatedMinutes: 20,
          description: 'Nói về 1 chủ đề trong 4 phút → lặp lại trong 3 phút → chốt lại trong 2 phút.',
        },
      ],
    },
    {
      weekNumber: 3,
      theme: 'Chinh phục Cụm từ Nâng cao & Forbidden Word Drill',
      focus: 'Vocabulary Sophistication & Collocations',
      unlocked: false,
      completedExercises: [],
      exercises: [
        {
          id: 'w3_ex1',
          type: 'forbidden_word',
          title: 'Forbidden Word Game: Cấm dùng từ đơn giản',
          skill: 'speaking',
          targetSubSkill: 'Ép não bộ tìm từ thay thế trình độ B2/C1',
          difficulty: 'B2',
          estimatedMinutes: 20,
          description: 'Thuyết trình 2 phút nhưng bị cấm dùng các từ như "good", "bad", "like", "make".',
        },
      ],
    },
    {
      weekNumber: 4,
      theme: 'Kiểm tra Đánh giá Giữa kỳ & Mở rộng Đa chất giọng',
      focus: 'Mid-term Assessment & Multi-accent Listening',
      unlocked: false,
      completedExercises: [],
      exercises: [
        {
          id: 'w4_ex1',
          type: 'dictation_pro',
          title: 'Dictation Pro: Giọng Anh - Mỹ - Úc',
          skill: 'listening',
          targetSubSkill: 'Thích ứng với đa dạng chất giọng native',
          difficulty: 'B2',
          estimatedMinutes: 20,
          description: 'Nghe và chép chính tả 3 đoạn đối thoại ngắn từ 3 vùng ngữ âm khác nhau.',
        },
      ],
    },
  ];

  return {
    id: `roadmap-${Date.now()}`,
    targetListening,
    targetSpeaking,
    estimatedWeeks: 8,
    weeks,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

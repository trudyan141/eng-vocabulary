import { NextResponse } from 'next/server';
import { generateJSON, requestKey } from '@/lib/learning/provider.server';
import { isTextGenerationModel } from '@/constants/skills-models';
import type { IeltsAiDrillQuestion, IeltsDrillSkillType } from '@/types/ielts';

export type { IeltsDrillSkillType };

export interface GeneratedSkillDrill {
  skill: IeltsDrillSkillType;
  title: string;
  targetTechniqueVi: string;
  contextText: string; // Passage text, Dialogue transcript (Speaker: line), Data summary, or Prompt
  dialogueLines?: { speaker: string; voiceId: string; text: string }[];
  questions: IeltsAiDrillQuestion[];
  sampleModel?: string;
  isFallback?: boolean;
}

const DRILL_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    targetTechniqueVi: { type: 'string' },
    contextText: { type: 'string' },
    dialogueLines: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          speaker: { type: 'string' },
          text: { type: 'string' },
        },
        required: ['speaker', 'text'],
      },
    },
    questions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          prompt: { type: 'string' },
          options: { type: 'array', items: { type: 'string' } },
          correctAnswer: { type: 'string' },
          explanationVi: { type: 'string' },
          translationVi: { type: 'string' },
        },
        required: ['id', 'prompt', 'correctAnswer', 'explanationVi', 'translationVi'],
      },
    },
    sampleModel: { type: 'string' },
  },
  required: ['title', 'targetTechniqueVi', 'contextText', 'questions'],
};

const OFFLINE_FALLBACKS: Record<IeltsDrillSkillType, GeneratedSkillDrill> = {
  skimming_scanning: {
    skill: 'skimming_scanning',
    title: 'Micro-Drill: Skimming & Scanning (Geothermal Heating in Reykjavik)',
    targetTechniqueVi: 'Đọc câu đầu 2 đoạn trong 45 giây (Skim), rồi quét tìm năm 1930 & 90% (Scan).',
    contextText:
      '[A] Few capital cities heat homes as cleanly as Reykjavik. Situated atop a volcanic rift, Iceland began piping natural underground hot water into municipal radiators in 1930, replacing imported coal smoke with steam.\n\n[B] Today, roughly 90 percent of residential buildings across the nation rely on geothermal networks operated by public utilities. Excess warm water even melts winter snow beneath downtown pavements, saving thousands of hours of manual clearing.',
    questions: [
      {
        id: 'sk-1',
        prompt: '(Skimming) Đoạn B chủ yếu nói về điều gì?',
        options: [
          'A. Chi phí nhập khẩu than năm 1930',
          'B. Quy mô ứng dụng địa nhiệt hiện nay cho nhà ở & sưởi vỉa hè',
          'C. Lịch sử phun trào núi lửa cổ đại',
        ],
        correctAnswer: 'B. Quy mô ứng dụng địa nhiệt hiện nay cho nhà ở & sưởi vỉa hè',
        explanationVi: 'Skimming câu đầu & câu thứ hai đoạn B nêu 90% nhà dùng địa nhiệt và làm tan tuyết vỉa hè.',
        translationVi: 'Đoạn B: Ngày nay, khoảng 90% công trình nhà ở trên cả nước phụ thuộc vào mạng lưới địa nhiệt do cơ quan công ích vận hành. Nước ấm dư thừa thậm chí làm tan tuyết mùa đông bên dưới vỉa hè trung tâm.',
      },
      {
        id: 'sk-2',
        prompt: '(Scanning) Năm nào Reykjavik bắt đầu dẫn nước nóng ngầm vào lò sưởi thành phố? (Điền số năm)',
        correctAnswer: '1930',
        explanationVi: 'Quét mắt tìm con số 4 chữ số ở đoạn A: "in 1930".',
        translationVi: 'Nằm trên một đứt gãy núi lửa, Iceland bắt đầu dẫn nước nóng tự nhiên ngầm vào lò sưởi thành phố năm 1930, thay thế khói than nhập khẩu bằng hơi nước.',
      },
      {
        id: 'sk-3',
        prompt: '(Scanning) Khoảng bao nhiêu phần trăm nhà dân cả nước dùng mạng lưới địa nhiệt? (VD: 90)',
        correctAnswer: '90',
        explanationVi: 'Đoạn B ghi rõ: "roughly 90 percent of residential buildings".',
        translationVi: 'Ngày nay, khoảng 90% các tòa nhà dân cư trên toàn quốc sử dụng mạng lưới địa nhiệt.',
      },
    ],
    isFallback: true,
  },
  tfng_logic: {
    skill: 'tfng_logic',
    title: 'Micro-Drill: Bắt Mạch FALSE vs NOT GIVEN (Night-Time Pollinators)',
    targetTechniqueVi: 'Tách câu hỏi thành Chủ ngữ–Động từ–Tân ngữ để phân biệt Trái ngược (FALSE) và Không nhắc (NOT GIVEN).',
    contextText:
      'While daytime bees receive most public attention, nocturnal moths pollinate nearly a third of wild meadow flowers after sunset. Researchers in Sussex placed infrared cameras beside blackberry bushes and discovered that moths visited blossoms more efficiently at night because calm winds allowed insects to hover steadily without losing nectar drops.',
    questions: [
      {
        id: 'tf-1',
        prompt: 'Moths account for less than 5% of meadow flower pollination.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctAnswer: 'FALSE',
        explanationVi: 'Bài ghi "nearly a third" (~33%), trái ngược hoàn toàn với "less than 5%" → FALSE.',
        translationVi: 'Bướm đêm chỉ chiếm chưa tới 5% lượng thụ phấn cho hoa đồng cỏ. (Bài đọc: bướm đêm thụ phấn gần 1/3 tổng số hoa dại sau hoàng hôn).',
      },
      {
        id: 'tf-2',
        prompt: 'Night-time winds in Sussex were calmer than daytime breezes, helping moths hover.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctAnswer: 'TRUE',
        explanationVi: 'Bài nói rõ "calm winds allowed insects to hover steadily" → TRUE.',
        translationVi: 'Gió ban đêm ở Sussex êm ả hơn gió ban ngày, giúp bướm đêm lơ lửng ổn định bên bông hoa.',
      },
      {
        id: 'tf-3',
        prompt: 'Infrared cameras in the Sussex study were funded by European honey farmers.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctAnswer: 'NOT GIVEN',
        explanationVi: 'Bài không hề đề cập ai tài trợ máy quay hồng ngoại → NOT GIVEN.',
        translationVi: 'Máy quay hồng ngoại trong nghiên cứu tại Sussex được các hộ nuôi ong châu Âu tài trợ. (Bài viết không nêu nguồn tài trợ).',
      },
    ],
    isFallback: true,
  },
  paraphrase_trap: {
    skill: 'paraphrase_trap',
    title: 'Micro-Drill: Săn Paraphrase Đồng Nghĩa Trong Bài Đọc',
    targetTechniqueVi: 'Không tìm mặt chữ giống hệt; hãy khớp cụm từ tương đương giữa câu hỏi và đoạn văn.',
    contextText:
      'Small rural libraries are no longer silent warehouses filled solely with dusty hardbacks. By offering high-speed broadband, tax-filing clinics, and afternoon coding clubs for teenagers, municipal branches have evolved into vital community anchors that prevent rural residents from feeling cut off.',
    questions: [
      {
        id: 'pa-1',
        prompt: 'Trong bài đọc, cụm nào đồng nghĩa với "avoid feeling isolated"?',
        options: [
          'A. filled solely with dusty hardbacks',
          'B. prevent residents from feeling cut off',
          'C. high-speed broadband',
        ],
        correctAnswer: 'B. prevent residents from feeling cut off',
        explanationVi: '"cut off" = bị cô lập / tách biệt (đồng nghĩa với "isolated").',
        translationVi: 'Các chi nhánh thư viện đã trở thành điểm tựa cộng đồng thiết yếu giúp cư dân nông thôn không cảm thấy bị cô lập.',
      },
      {
        id: 'pa-2',
        prompt: 'Cụm nào trong bài diễn đạt lại ý "local government libraries"? (Write exact phrase: municipal branches)',
        correctAnswer: 'municipal branches',
        explanationVi: '"municipal" = thuộc chính quyền địa phương; "branches" = các chi nhánh thư viện.',
        translationVi: 'Bằng việc cung cấp băng thông rộng, hỗ trợ khai thuế và câu lạc bộ lập trình, các chi nhánh thư viện địa phương đang gắn kết cư dân.',
      },
    ],
    isFallback: true,
  },
  listening_distractor: {
    skill: 'listening_distractor',
    title: 'Micro-Drill: Bắt Bẫy Tự Sửa Thông Tin (Listening Distractor)',
    targetTechniqueVi: 'Nghe audio 1 lần (nút Nghe bên dưới), chú ý các từ "Actually / Oh sorry / Instead" để không dính bẫy.',
    contextText:
      'Agent: Welcome to Oakridge Hostel. Let’s confirm your booking for Room 204 starting 12 June.\nGuest: Actually, my flight lands a day later, so let’s change check-in to 13 June, and could we take the quiet Room 308 instead?\nAgent: Done! Standard rate was £38 per night, though weekend guests pay £42.',
    dialogueLines: [
      { speaker: 'Agent', voiceId: 'en-GB-SoniaNeural', text: 'Welcome to Oakridge Hostel. Let us confirm your booking for Room 204 starting twelve June.' },
      { speaker: 'Guest', voiceId: 'en-GB-RyanNeural', text: 'Actually, my flight lands a day later, so let us change check-in to thirteen June, and could we take the quiet Room 308 instead?' },
      { speaker: 'Agent', voiceId: 'en-GB-SoniaNeural', text: 'Done! Our weekday rate is thirty-eight pounds per night, though since you stay on Saturday, your final rate is forty-two pounds.' },
    ],
    questions: [
      {
        id: 'ld-1',
        prompt: 'What is the FINAL check-in date confirmed? (Number + Month, e.g. 13 June)',
        correctAnswer: '13 June',
        explanationVi: 'Bẫy Distractor: 12 June bị đổi thành 13 June ("my flight lands a day later").',
        translationVi: 'Khách: Thực ra chuyến bay của tôi hạ cánh trễ hơn 1 ngày, nên hãy đổi ngày nhận phòng sang 13 tháng 6.',
      },
      {
        id: 'ld-2',
        prompt: 'Which room number did the guest choose instead?',
        correctAnswer: '308',
        explanationVi: 'Bẫy Distractor: Room 204 được đổi thành Room 308 ("Room 308 instead").',
        translationVi: 'Khách hỏi: Và chúng tôi có thể đổi sang lấy Phòng 308 yên tĩnh thay cho phòng cũ không?',
      },
      {
        id: 'ld-3',
        prompt: 'How much will the guest actually pay per night? (£___)',
        correctAnswer: '42',
        explanationVi: '38 bảng là giá ngày thường, khách ở thứ Bảy nên giá chốt là £42.',
        translationVi: 'Lễ tân: Giá ngày thường là 38 bảng mỗi đêm, nhưng vì bạn ở vào thứ Bảy nên giá cuối cùng là 42 bảng.',
      },
    ],
    isFallback: true,
  },
  writing_overview: {
    skill: 'writing_overview',
    title: 'Micro-Drill: Luyện Viết Đoạn Overview Task 1 (2–3 Câu)',
    targetTechniqueVi: 'Nhìn nhanh số liệu và chỉ chọn 2 điểm nổi bật nhất để viết Overview (tuyệt đối không liệt kê hết số liệu).',
    contextText:
      'Số liệu: Tỷ lệ hộ gia đình có máy rửa chén (2000 → 2020): Quốc gia A tăng 20% → 65%; Quốc gia B tăng 35% → 58%; Quốc gia C giữ thấp 8% → 14%.',
    questions: [
      {
        id: 'wo-1',
        prompt: 'Câu nào sau đây là một Overview ĐẠT CHUẨN Band 7.5+ (không nhét quá nhiều số liệu lẻ)?',
        options: [
          'A. In 2000 Country A was 20%, Country B was 35%, and Country C was 8%.',
          'B. Overall, dishwasher ownership increased in all three nations over the twenty-year period, with Country A experiencing the sharpest growth to overtake Country B.',
          'C. Dishwashers are very useful for busy families in modern cities.',
        ],
        correctAnswer: 'B. Overall, dishwasher ownership increased in all three nations over the twenty-year period, with Country A experiencing the sharpest growth to overtake Country B.',
        explanationVi: 'A liệt kê quá nhiều số liệu (mô tả thân bài), C là ý kiến cá nhân (cấm trong Task 1). B tóm tắt xu hướng + sự vượt qua hoàn hảo!',
        translationVi: 'Nhìn chung, tỷ lệ sở hữu máy rửa chén đã tăng ở cả ba quốc gia trong giai đoạn 20 năm, trong đó Quốc gia A có mức tăng mạnh nhất để vượt qua Quốc gia B.',
      },
    ],
    sampleModel:
      'Overall, dishwasher ownership rose across all three surveyed countries between 2000 and 2020, with Country A posting the fastest growth to overtake Country B by the end of the period.',
    isFallback: true,
  },
  speaking_peel: {
    skill: 'speaking_peel',
    title: 'Micro-Drill: Luyện Công Thức PEEL Speaking Part 3',
    targetTechniqueVi: 'Trả lời theo 4 nhịp: Point (Quan điểm) → Explain (Lý do) → Example (Ví dụ) → Link (Chốt ý).',
    contextText:
      'Question (Part 3): Why do many young professionals prefer renting apartments near transit stations instead of buying houses in quiet suburbs?',
    questions: [
      {
        id: 'sp-1',
        prompt: 'Trong cấu trúc PEEL, câu mở đầu "Point" nên làm gì ngay lập tức?',
        options: [
          'A. Kể một câu chuyện dài hồi cấp 3',
          'B. Nêu thẳng 1–2 lý do cốt lõi trả lời trực tiếp câu hỏi (tiết kiệm thời gian di chuyển & linh hoạt nghề nghiệp)',
          'C. Nói "That is a very difficult question" rồi im lặng',
        ],
        correctAnswer: 'B. Nêu thẳng 1–2 lý do cốt lõi trả lời trực tiếp câu hỏi (tiết kiệm thời gian di chuyển & linh hoạt nghề nghiệp)',
        explanationVi: 'Point luôn đi thẳng vào ý chính ngay câu đầu để giám khảo dễ theo dõi mạch Coherence.',
        translationVi: 'Đề hỏi: Vì sao nhiều nhân sự trẻ thích thuê căn hộ gần ga tàu điện hơn là mua nhà ở vùng ngoại ô yên tĩnh? → Điểm hấp dẫn chính là tiết kiệm thời gian đi làm và giữ sự linh hoạt khi chuyển việc.',
      },
    ],
    sampleModel:
      '(Point) The main attraction is saving daily commute time while staying flexible for career moves. (Explain) Living beside a train line eliminates exhausting rush-hour driving and avoids locking huge savings into a 30-year mortgage. (Example) For example, friends working in tech often switch offices across town every two years, so renting keeps their commute under twenty minutes. (Link) Therefore, convenience and mobility outweigh home ownership early in a career.',
    isFallback: true,
  },
};

export async function POST(request: Request) {
  let body: { skill?: IeltsDrillSkillType; level?: 'beginner' | 'intermediate' };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'Dữ liệu yêu cầu chưa hợp lệ.' }, { status: 400 });
  }

  const skill: IeltsDrillSkillType =
    body.skill && body.skill in OFFLINE_FALLBACKS ? body.skill : 'skimming_scanning';
  const level = body.level === 'intermediate' ? 'Band 6.0–7.5' : 'Beginner Band 4.0–5.5';

  const key = requestKey(request);
  const headerModel = request.headers.get('x-gemini-model') || 'gemini-2.5-flash-lite';
  const model = isTextGenerationModel(headerModel) ? headerModel : 'gemini-2.5-flash-lite';

  if (!key.trim()) {
    return NextResponse.json(OFFLINE_FALLBACKS[skill]);
  }

  const prompt = `Create a fresh, concise, authentic IELTS Academic focused micro-drill for skill "${skill}" tailored for ${level}.
Return JSON strictly matching the schema. Keep all explanations (targetTechniqueVi, explanationVi) and full natural Vietnamese sentence translations (translationVi — translating the full English question/dialogue meaning clearly for beginners) in natural Vietnamese.
If skill is "listening_distractor", populate dialogueLines (2–3 turns alternating Agent/Guest or Tutor/Student with self-correction distractor traps) AND questions testing those traps.
If skill is "tfng_logic", provide 3 statements where options are ["TRUE","FALSE","NOT GIVEN"] testing TRUE vs FALSE vs NOT GIVEN boundaries cleanly.
If skill is "skimming_scanning", provide a 2-paragraph [A] [B] micro-passage + 1 Skimming MCQ + 2 Scanning short-answer questions (specific year/number/proper noun in the passage).`;

  try {
    const generated = (await generateJSON(
      prompt,
      key,
      request.signal,
      DRILL_SCHEMA,
      35000,
      model,
      'You are an IELTS curriculum designer generating focused technique practice micro-drills.',
      3000,
      true
    )) as Omit<GeneratedSkillDrill, 'skill'>;

    const normalizedDialogue = Array.isArray(generated.dialogueLines)
      ? generated.dialogueLines.map((d, i) => ({
          speaker: d.speaker,
          voiceId: i % 2 === 0 ? 'en-GB-SoniaNeural' : 'en-GB-RyanNeural',
          text: d.text,
        }))
      : undefined;

    return NextResponse.json({
      skill,
      title: generated.title,
      targetTechniqueVi: generated.targetTechniqueVi,
      contextText: generated.contextText,
      dialogueLines: normalizedDialogue,
      questions: generated.questions,
      sampleModel: generated.sampleModel,
      isFallback: false,
    } satisfies GeneratedSkillDrill);
  } catch {
    return NextResponse.json(OFFLINE_FALLBACKS[skill]);
  }
}

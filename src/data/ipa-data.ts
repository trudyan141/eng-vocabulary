
export interface IpaExample {
  word: string;
  transcription: string;
  audio?: string; // Optional audio path or ID
}

export interface IpaSound {
  id: string;
  symbol: string;
  name: string;
  description: string;
  descriptionVi?: string; // New field for Vietnamese description
  youtubeUrl: string; // Full YouTube URL
  ttsValue?: string; // Text to send to TTS engine if symbol is not pronounceable
  examples: IpaExample[];
}

export interface IpaCategory {
  id: string;
  title: string;
  description: string;
  sounds: IpaSound[];
}

export const ipaData: IpaCategory[] = [
  {
    id: 'monophthongs',
    title: 'Monophthongs',
    description: 'Single vowel sounds',
    sounds: [
      {
        id: 'i-sit',
        symbol: 'ɪ',
        name: 'sit',
        description: 'Mouth slightly open to the sides, tongue raised high but not too high.',
        descriptionVi: 'Cách phát âm: Tương tự âm "i" trong tiếng Việt nhưng rất ngắn (khoảng 1/2 độ dài). Miệng mở nhẹ sang hai bên, lưỡi nâng cao nhưng không quá cao.',
        youtubeUrl: 'https://www.youtube.com/watch?v=TNFKG0yvDx4', 
        ttsValue: 'it',
        examples: [
          { word: 'sit', transcription: '/sɪt/' },
          { word: 'hit', transcription: '/hɪt/' },
          { word: 'fit', transcription: '/fɪt/' },
          { word: 'bit', transcription: '/bɪt/' },
          { word: 'kit', transcription: '/kɪt/' },
          { word: 'lip', transcription: '/lɪp/' },
          { word: 'win', transcription: '/wɪn/' },
          { word: 'miss', transcription: '/mɪs/' },
          { word: 'ship', transcription: '/ʃɪp/' },
          { word: 'fish', transcription: '/fɪʃ/' },
          { word: 'chips', transcription: '/tʃɪps/' },
          { word: 'rich', transcription: '/rɪtʃ/' },
          { word: 'big', transcription: '/bɪɡ/' },
          { word: 'chicken', transcription: '/ˈtʃɪkɪn/' },
          { word: 'visit', transcription: '/ˈvɪzɪt/' }
        ]
      },
      {
        id: 'i-see',
        symbol: 'iː',
        name: 'see',
        description: 'Long "i" sound. Smile widely and hold the sound longer.',
        descriptionVi: 'Âm "i" dài. Kéo dài âm "i", miệng mở rộng sang hai bên như đang cười.',
        youtubeUrl: 'https://www.youtube.com/watch?v=PZwKFFp7V50', // Updated with provided URL from prompt context or generic placeholder if not specific
        ttsValue: 'ee',
        examples: [
          { word: 'see', transcription: '/siː/' },
          { word: 'sea', transcription: '/siː/' },
          { word: 'bee', transcription: '/biː/' },
          { word: 'key', transcription: '/kiː/' },
          { word: 'me', transcription: '/miː/' },
          { word: 'tea', transcription: '/tiː/' },
          { word: 'eat', transcription: '/iːt/' },
          { word: 'each', transcription: '/iːtʃ/' },
          { word: 'feel', transcription: '/fiːl/' },
          { word: 'green', transcription: '/ɡriːn/' },
          { word: 'tree', transcription: '/triː/' },
          { word: 'three', transcription: '/θriː/' },
          { word: 'sleep', transcription: '/sliːp/' },
          { word: 'people', transcription: '/ˈpiːpl/' },
          { word: 'evening', transcription: '/ˈiːvnɪŋ/' }
        ]
      },
      {
        id: 'e-bed',
        symbol: 'e',
        name: 'bed',
        description: 'Short "e", similar to "get" or "bed". Mouth open wider than /ɪ/.',
        descriptionVi: 'Âm "e" ngắn. Mở miệng rộng hơn âm /ɪ/, phát âm dứt khoát như "e" trong "em".',
        youtubeUrl: 'https://www.youtube.com/watch?v=hLN1cdSTDo8',
        ttsValue: 'eh',
        examples: [
           { word: 'bed', transcription: '/bed/' },
           { word: 'red', transcription: '/red/' },
           { word: 'head', transcription: '/hed/' },
           { word: 'said', transcription: '/sed/' },
           { word: 'get', transcription: '/ɡet/' },
           { word: 'set', transcription: '/set/' },
           { word: 'met', transcription: '/met/' },
           { word: 'let', transcription: '/let/' },
           { word: 'men', transcription: '/men/' },
           { word: 'ten', transcription: '/ten/' },
           { word: 'pen', transcription: '/pen/' },
           { word: 'help', transcription: '/help/' },
           { word: 'friend', transcription: '/frend/' },
           { word: 'weather', transcription: '/ˈweðər/' },
           { word: 'bread', transcription: '/bred/' }
        ]
      },
      {
        id: 'ae-cat',
        symbol: 'æ',
        name: 'cat',
        description: 'Open front vowel. Jaw drops down, tongue flat.',
        descriptionVi: 'Âm "a" bẹt. Hạ thấp hàm, miệng mở rộng, lưỡi đặt phẳng và thấp.',
        youtubeUrl: 'https://www.youtube.com/watch?v=qVhaIHk88a8',
        ttsValue: 'at',
        examples: [
          { word: 'cat', transcription: '/kæt/' },
          { word: 'bat', transcription: '/bæt/' },
          { word: 'hat', transcription: '/hæt/' },
          { word: 'map', transcription: '/mæp/' },
          { word: 'bad', transcription: '/bæd/' },
          { word: 'dad', transcription: '/dæd/' },
          { word: 'man', transcription: '/mæn/' },
          { word: 'can', transcription: '/kæn/' },
          { word: 'have', transcription: '/hæv/' },
          { word: 'back', transcription: '/bæk/' },
          { word: 'black', transcription: '/blæk/' },
          { word: 'happy', transcription: '/ˈhæpi/' },
          { word: 'apple', transcription: '/ˈæpl/' },
          { word: 'travel', transcription: '/ˈtrævl/' },
          { word: 'rabbit', transcription: '/ˈræbɪt/' }
        ]
      },
       {
          id: 'a-cup',
          symbol: 'ʌ',
          name: 'cup',
          description: 'Mid-central vowel. Relaxed mouth, short sound.',
          descriptionVi: 'Âm "ă" ngắn. Miệng thư giãn, phát âm ngắn và gọn (lai giữa "ă" và "ơ").',
          youtubeUrl: 'https://www.youtube.com/watch?v=PZwKFFp7V50',
          ttsValue: 'up',
          examples: [
             { word: 'cup', transcription: '/kʌp/' },
             { word: 'up', transcription: '/ʌp/' },
             { word: 'us', transcription: '/ʌs/' },
             { word: 'bus', transcription: '/bʌs/' },
             { word: 'cut', transcription: '/kʌt/' },
             { word: 'but', transcription: '/bʌt/' },
             { word: 'hut', transcription: '/hʌt/' },
             { word: 'run', transcription: '/rʌn/' },
             { word: 'gun', transcription: '/ɡʌn/' },
             { word: 'sun', transcription: '/sʌn/' },
             { word: 'love', transcription: '/lʌv/' },
             { word: 'much', transcription: '/mʌtʃ/' },
             { word: 'under', transcription: '/ˈʌndər/' },
             { word: 'money', transcription: '/ˈmʌni/' },
             { word: 'mother', transcription: '/ˈmʌðər/' }
          ]
       },
       {
          id: 'a-father',
          symbol: 'ɑː',
          name: 'father',
          description: 'Open back vowel. Jaw drops low, tongue pulls back.',
          descriptionVi: 'Âm "a" dài. Hạ thấp hàm, mở rộng khoang miệng, âm phát ra từ sâu trong cổ họng.',
          youtubeUrl: 'https://www.youtube.com/watch?v=uDHMuMQdBNw',
          ttsValue: 'ah',
          examples: [
             { word: 'father', transcription: '/ˈfɑːðər/' },
             { word: 'car', transcription: '/kɑːr/' },
             { word: 'far', transcription: '/fɑːr/' },
             { word: 'bar', transcription: '/bɑːr/' },
             { word: 'star', transcription: '/stɑːr/' },
             { word: 'art', transcription: '/ɑːrt/' },
             { word: 'start', transcription: '/stɑːrt/' },
             { word: 'part', transcription: '/pɑːrt/' },
             { word: 'park', transcription: '/pɑːrk/' },
             { word: 'dark', transcription: '/dɑːrk/' },
             { word: 'arm', transcription: '/ɑːrm/' },
             { word: 'heart', transcription: '/hɑːrt/' },
             { word: 'large', transcription: '/lɑːrdʒ/' },
             { word: 'hard', transcription: '/hɑːrd/' },
             { word: 'garden', transcription: '/ˈɡɑːrdn/' }
          ]
       },
       {
          id: 'o-pot',
          symbol: 'ɒ',
          name: 'pot',
          description: 'Rounded open back vowel. Lips slightly rounded.',
          descriptionVi: 'Âm "o" ngắn. Tròn môi nhẹ, hạ hàm, phát âm ngắn gọn.',
          youtubeUrl: 'https://www.youtube.com/watch?v=MAk-XtHsyzM',
          ttsValue: 'odd',
          examples: [
             { word: 'pot', transcription: '/pɒt/' },
             { word: 'hot', transcription: '/hɒt/' },
             { word: 'got', transcription: '/ɡɒt/' },
             { word: 'lot', transcription: '/lɒt/' },
             { word: 'not', transcription: '/nɒt/' },
             { word: 'box', transcription: '/bɒks/' },
             { word: 'fox', transcription: '/fɒks/' },
             { word: 'dog', transcription: '/dɒɡ/' },
             { word: 'stop', transcription: '/stɒp/' },
             { word: 'top', transcription: '/tɒp/' },
             { word: 'cost', transcription: '/kɒst/' },
             { word: 'coffee', transcription: '/ˈkɒfi/' },
             { word: 'office', transcription: '/ˈɒfɪs/' },
             { word: 'clock', transcription: '/klɒk/' },
             { word: 'doctor', transcription: '/ˈdɒktər/' }
          ]
       },
       {
          id: 'o-door',
          symbol: 'ɔː',
          name: 'door',
          description: 'Long rounded back vowel.',
          descriptionVi: 'Âm "o" dài. Tròn môi, lưỡi hơi cong lên và kéo về phía sau.',
          youtubeUrl: 'https://www.youtube.com/watch?v=KHllC40_u1Q',
          ttsValue: 'or',
          examples: [
             { word: 'door', transcription: '/dɔːr/' },
             { word: 'floor', transcription: '/flɔːr/' },
             { word: 'four', transcription: '/fɔːr/' },
             { word: 'more', transcription: '/mɔːr/' },
             { word: 'store', transcription: '/stɔːr/' },
             { word: 'bored', transcription: '/bɔːrd/' },
             { word: 'cord', transcription: '/kɔːrd/' },
             { word: 'horse', transcription: '/hɔːrs/' },
             { word: 'law', transcription: '/lɔː/' },
             { word: 'saw', transcription: '/sɔː/' },
             { word: 'raw', transcription: '/rɔː/' },
             { word: 'call', transcription: '/kɔːl/' },
             { word: 'ball', transcription: '/bɔːl/' },
             { word: 'walk', transcription: '/wɔːk/' },
             { word: 'water', transcription: '/ˈwɔːtər/' }
          ]
       },
       {
          id: 'u-book',
          symbol: 'ʊ',
          name: 'book',
          description: 'Near-close near-back vowel. Lips rounded loosely.',
          descriptionVi: 'Âm "u" ngắn. Môi tròn, âm phát ra ngắn (như "u" trong "tui").',
          youtubeUrl: 'https://www.youtube.com/watch?v=eJ7dM_LU9t4',
          ttsValue: 'put',
          examples: [
             { word: 'book', transcription: '/bʊk/' },
             { word: 'cook', transcription: '/kʊk/' },
             { word: 'look', transcription: '/lʊk/' },
             { word: 'took', transcription: '/tʊk/' },
             { word: 'good', transcription: '/ɡʊd/' },
             { word: 'wood', transcription: '/wʊd/' },
             { word: 'foot', transcription: '/fʊt/' },
             { word: 'put', transcription: '/pʊt/' },
             { word: 'push', transcription: '/pʊʃ/' },
             { word: 'pull', transcription: '/pʊl/' },
             { word: 'full', transcription: '/fʊl/' },
             { word: 'sugar', transcription: '/ˈʃʊɡər/' },
             { word: 'woman', transcription: '/ˈwʊmən/' },
             { word: 'could', transcription: '/kʊd/' },
             { word: 'would', transcription: '/wʊd/' }
          ]
       },
       {
          id: 'u-food',
          symbol: 'uː',
          name: 'food',
          description: 'Close back rounded vowel. Lips very rounded.',
          descriptionVi: 'Âm "u" dài. Chu môi về phía trước, kéo dài âm "u".',
          youtubeUrl: 'https://www.youtube.com/watch?v=mnKEGLuEzV4',
          ttsValue: 'oo',
          examples: [
             { word: 'food', transcription: '/fuːd/' },
             { word: 'mood', transcription: '/muːd/' },
             { word: 'moon', transcription: '/muːn/' },
             { word: 'noon', transcription: '/nuːn/' },
             { word: 'soon', transcription: '/suːn/' },
             { word: 'pool', transcription: '/puːl/' },
             { word: 'cool', transcription: '/kuːl/' },
             { word: 'tool', transcription: '/tuːl/' },
             { word: 'school', transcription: '/skuːl/' },
             { word: 'room', transcription: '/ruːm/' },
             { word: 'boot', transcription: '/buːt/' },
             { word: 'shoe', transcription: '/ʃuː/' },
             { word: 'two', transcription: '/tuː/' },
             { word: 'blue', transcription: '/bluː/' },
             { word: 'group', transcription: '/ɡruːp/' }
          ]
       },
       {
          id: 'e-sofa',
          symbol: 'ə',
          name: 'sofa',
          description: 'The Schwa sound. Very relaxed, central vowel.',
          descriptionVi: 'Âm "ơ" (Schwa). Âm lướt, miệng và lưỡi thả lỏng hoàn toàn.',
          youtubeUrl: 'https://www.youtube.com/watch?v=wg0P0oYkniE',
          ttsValue: 'uh',
          examples: [
             { word: 'another', transcription: '/əˈnʌðər/' },
             { word: 'about', transcription: '/əˈbaʊt/' },
             { word: 'again', transcription: '/əˈɡen/' },
             { word: 'away', transcription: '/əˈweɪ/' },
             { word: 'around', transcription: '/əˈraʊnd/' },
             { word: 'arrive', transcription: '/əˈraɪv/' },
             { word: 'sofa', transcription: '/ˈsəʊfə/' },
             { word: 'banana', transcription: '/bəˈnɑːnə/' },
             { word: 'zebra', transcription: '/ˈziːbrə/' },
             { word: 'mother', transcription: '/ˈmʌðər/' },
             { word: 'father', transcription: '/ˈfɑːðər/' },
             { word: 'brother', transcription: '/ˈbrʌðər/' },
             { word: 'picture', transcription: '/ˈpɪktʃər/' },
             { word: 'doctor', transcription: '/ˈdɒktər/' },
             { word: 'problem', transcription: '/ˈprɒbləm/' }
          ]
       },
       {
          id: 'er-bird',
          symbol: 'ɜː',
          name: 'bird',
          description: 'Mid-central long vowel.',
          descriptionVi: 'Âm "ơ" dài cong lưỡi. Môi hơi tròn, đầu lưỡi cong lên hướng về vòm miệng.',
          youtubeUrl: 'https://www.youtube.com/watch?v=zSJJWHymEPw',
          ttsValue: 'ur',
          examples: [
             { word: 'bird', transcription: '/bɜːrd/' },
             { word: 'third', transcription: '/θɜːrd/' },
             { word: 'word', transcription: '/wɜːrd/' },
             { word: 'work', transcription: '/wɜːrk/' },
             { word: 'world', transcription: '/wɜːrld/' },
             { word: 'first', transcription: '/fɜːrst/' },
             { word: 'girl', transcription: '/ɡɜːrl/' },
             { word: 'shirt', transcription: '/ʃɜːrt/' },
             { word: 'skirt', transcription: '/skɜːrt/' },
             { word: 'dirty', transcription: '/ˈdɜːrti/' },
             { word: 'nurse', transcription: '/nɜːrs/' },
             { word: 'purse', transcription: '/pɜːrs/' },
             { word: 'turn', transcription: '/tɜːrn/' },
             { word: 'burn', transcription: '/bɜːrn/' },
             { word: 'hurt', transcription: '/hɜːrt/' }
          ]
       }
    ]
  },
  {
    id: 'diphthongs',
    title: 'Diphthongs',
    description: 'Double vowel sounds',
    sounds: [
      {
        id: 'ei-day',
        symbol: 'eɪ',
        name: 'face',
        description: 'Glide from /e/ to /ɪ/.',
        descriptionVi: 'Nguyên âm đôi "ê-i". Lướt từ /e/ sang /ɪ/.',
        youtubeUrl: 'https://www.youtube.com/watch?v=5FMPlqlFt9g',
        ttsValue: 'ay',
        examples: [
          { word: 'day', transcription: '/deɪ/' },
          { word: 'say', transcription: '/seɪ/' },
          { word: 'pay', transcription: '/peɪ/' },
          { word: 'way', transcription: '/weɪ/' },
          { word: 'may', transcription: '/meɪ/' },
          { word: 'face', transcription: '/feɪs/' },
          { word: 'case', transcription: '/keɪs/' },
          { word: 'space', transcription: '/speɪs/' },
          { word: 'place', transcription: '/pleɪs/' },
          { word: 'race', transcription: '/reɪs/' },
          { word: 'eight', transcription: '/eɪt/' },
          { word: 'weight', transcription: '/weɪt/' },
          { word: 'wait', transcription: '/weɪt/' },
          { word: 'late', transcription: '/leɪt/' },
          { word: 'game', transcription: '/ɡeɪm/' }
        ]
      },
       {
          id: 'ai-eye',
          symbol: 'aɪ',
          name: 'price',
          description: 'Glide from /a/ to /ɪ/.',
          descriptionVi: 'Nguyên âm đôi "a-i". Lướt từ /a/ sang /ɪ/ (như "ai").',
          youtubeUrl: 'https://www.youtube.com/watch?v=Hb8COxAtl14',
          ttsValue: 'eye',
          examples: [
             { word: 'eye', transcription: '/aɪ/' },
             { word: 'my', transcription: '/maɪ/' },
             { word: 'buy', transcription: '/baɪ/' },
             { word: 'by', transcription: '/baɪ/' },
             { word: 'fly', transcription: '/flaɪ/' },
             { word: 'sky', transcription: '/skaɪ/' },
             { word: 'hi', transcription: '/haɪ/' },
             { word: 'high', transcription: '/haɪ/' },
             { word: 'light', transcription: '/laɪt/' },
             { word: 'night', transcription: '/naɪt/' },
             { word: 'right', transcription: '/raɪt/' },
             { word: 'time', transcription: '/taɪm/' },
             { word: 'life', transcription: '/laɪf/' },
             { word: 'like', transcription: '/laɪk/' },
             { word: 'price', transcription: '/praɪs/' }
          ]
       },
       {
          id: 'oi-boy',
          symbol: 'ɔɪ',
          name: 'choice',
          description: 'Glide from /ɔ/ to /ɪ/.',
          descriptionVi: 'Nguyên âm đôi "o-i". Lướt từ /ɔ/ sang /ɪ/ (như "oi").',
          youtubeUrl: 'https://www.youtube.com/watch?v=rgWse3tloTw',
          ttsValue: 'oy',
          examples: [
             { word: 'boy', transcription: '/bɔɪ/' },
             { word: 'toy', transcription: '/tɔɪ/' },
             { word: 'joy', transcription: '/dʒɔɪ/' },
             { word: 'oil', transcription: '/ɔɪl/' },
             { word: 'boil', transcription: '/bɔɪl/' },
             { word: 'soil', transcription: '/sɔɪl/' },
             { word: 'choice', transcription: '/tʃɔɪs/' },
             { word: 'voice', transcription: '/vɔɪs/' },
             { word: 'noise', transcription: '/nɔɪz/' },
             { word: 'coin', transcription: '/kɔɪn/' },
             { word: 'join', transcription: '/dʒɔɪn/' },
             { word: 'point', transcription: '/pɔɪnt/' },
             { word: 'avoid', transcription: '/əˈvɔɪd/' },
             { word: 'enjoy', transcription: '/ɪnˈdʒɔɪ/' },
             { word: 'destroy', transcription: '/adɪˈstrɔɪ/' }
          ]
       },
       {
          id: 'ou-go',
          symbol: 'əʊ',
          name: 'goat',
          description: 'Glide from /ə/ to /ʊ/.',
          descriptionVi: 'Nguyên âm đôi "ơ-u". Lướt từ /ə/ sang /ʊ/ (như "âu").',
          youtubeUrl: 'https://www.youtube.com/watch?v=r1BRCG0P9C8',
          ttsValue: 'oh',
          examples: [
             { word: 'go', transcription: '/ɡəʊ/' },
             { word: 'no', transcription: '/nəʊ/' },
             { word: 'so', transcription: '/səʊ/' },
             { word: 'home', transcription: '/həʊm/' },
             { word: 'phone', transcription: '/fəʊn/' },
             { word: 'bone', transcription: '/bəʊn/' },
             { word: 'goat', transcription: '/ɡəʊt/' },
             { word: 'boat', transcription: '/bəʊt/' },
             { word: 'coat', transcription: '/kəʊt/' },
             { word: 'road', transcription: '/rəʊd/' },
             { word: 'load', transcription: '/ləʊd/' },
             { word: 'hello', transcription: '/həˈləʊ/' },
             { word: 'potato', transcription: '/pəˈteɪtəʊ/' },
             { word: 'tomato', transcription: '/təˈmɑːtəʊ/' },
             { word: 'window', transcription: '/ˈwɪndəʊ/' }
          ]
       },
       {
          id: 'au-cow',
          symbol: 'aʊ',
          name: 'mouth',
          description: 'Glide from /a/ to /ʊ/.',
          descriptionVi: 'Nguyên âm đôi "a-u". Lướt từ /a/ sang /ʊ/ (như "ao").',
          youtubeUrl: 'https://www.youtube.com/watch?v=9WDnVMQIaTs',
          ttsValue: 'ow',
          examples: [
             { word: 'cow', transcription: '/kaʊ/' },
             { word: 'how', transcription: '/haʊ/' },
             { word: 'now', transcription: '/naʊ/' },
             { word: 'wow', transcription: '/waʊ/' },
             { word: 'owl', transcription: '/aʊl/' },
             { word: 'out', transcription: '/aʊt/' },
             { word: 'loud', transcription: '/laʊd/' },
             { word: 'cloud', transcription: '/klaʊd/' },
             { word: 'sound', transcription: '/saʊnd/' },
             { word: 'round', transcription: '/raʊnd/' },
             { word: 'mouth', transcription: '/maʊθ/' },
             { word: 'house', transcription: '/haʊs/' },
             { word: 'mouse', transcription: '/maʊs/' },
             { word: 'flower', transcription: '/ˈflaʊər/' },
             { word: 'power', transcription: '/ˈpaʊər/' }
          ]
       },
       {
          id: 'ia-near',
          symbol: 'ɪə',
          name: 'near',
          description: 'Glide from /ɪ/ to /ə/.',
          descriptionVi: 'Nguyên âm đôi "ia". Lướt từ /ɪ/ sang /ə/.',
          youtubeUrl: 'https://www.youtube.com/watch?v=vC0h4S0YPJc',
          ttsValue: 'ear',
          examples: [
             { word: 'ear', transcription: '/ɪər/' },
             { word: 'hear', transcription: '/hɪər/' },
             { word: 'near', transcription: '/nɪər/' },
             { word: 'fear', transcription: '/fɪər/' },
             { word: 'dear', transcription: '/dɪər/' },
             { word: 'year', transcription: '/jɪər/' },
             { word: 'clear', transcription: '/klɪər/' },
             { word: 'here', transcription: '/hɪər/' },
             { word: 'cheer', transcription: '/tʃɪər/' },
             { word: 'beer', transcription: '/bɪər/' },
             { word: 'idea', transcription: '/aɪˈdɪə/' },
             { word: 'series', transcription: '/ˈsɪəriːz/' },
             { word: 'period', transcription: '/ˈpɪərɪəd/' },
             { word: 'career', transcription: '/kəˈrɪər/' },
             { word: 'appear', transcription: '/əˈpɪər/' }
          ]
       },
       {
          id: 'ea-hair',
          symbol: 'eə',
          name: 'hair',
          description: 'Glide from /e/ to /ə/.',
          descriptionVi: 'Nguyên âm đôi "e-ơ". Lướt từ /e/ sang /ə/.',
          youtubeUrl: 'https://www.youtube.com/watch?v=0J7-5maJJIk',
          ttsValue: 'air',
          examples: [
             { word: 'air', transcription: '/eər/' },
             { word: 'fair', transcription: '/feər/' },
             { word: 'hair', transcription: '/heər/' },
             { word: 'pair', transcription: '/peər/' },
             { word: 'chair', transcription: '/tʃeər/' },
             { word: 'wear', transcription: '/weər/' },
             { word: 'bear', transcription: '/beər/' },
             { word: 'pear', transcription: '/peər/' },
             { word: 'tear', transcription: '/teər/' },
             { word: 'share', transcription: '/ʃeər/' },
             { word: 'there', transcription: '/ðeər/' },
             { word: 'where', transcription: '/weər/' },
             { word: 'parent', transcription: '/ˈpeərənt/' },
             { word: 'airport', transcription: '/ˈeərpɔːrt/' },
             { word: 'careful', transcription: '/ˈkeərfʊl/' }
          ]
       },
       {
          id: 'ua-tour',
          symbol: 'ʊə',
          name: 'tour',
          description: 'Glide from /ʊ/ to /ə/.',
          descriptionVi: 'Nguyên âm đôi "u-ơ". Lướt từ /ʊ/ sang /ə/.',
          youtubeUrl: 'https://www.youtube.com/watch?v=nHSqluHrD-U',
          ttsValue: 'tour',
          examples: [
             { word: 'tour', transcription: '/tʊər/' },
             { word: 'sure', transcription: '/ʃʊər/' },
             { word: 'pure', transcription: '/pjʊər/' },
             { word: 'cure', transcription: '/kjʊər/' },
             { word: 'lure', transcription: '/lʊər/' },
             { word: 'during', transcription: '/ˈdʒʊərɪŋ/' },
             { word: 'europe', transcription: '/ˈjʊərəp/' },
             { word: 'jury', transcription: '/ˈdʒʊəri/' },
             { word: 'poor', transcription: '/pʊər/' }, // In some dialects merging with door
             { word: 'tourist', transcription: '/ˈtʊərɪst/' },
             { word: 'insure', transcription: '/ɪnˈʃʊər/' },
             { word: 'assure', transcription: '/əˈʃʊər/' },
             { word: 'mature', transcription: '/məˈtʃʊər/' },
             { word: 'secure', transcription: '/sɪˈkjʊər/' },
             { word: 'curious', transcription: '/ˈkjʊərɪəs/' }
          ]
       }
    ]
  },
  {
    id: 'consonants',
    title: 'Consonants',
    description: 'Consonant sounds',
    sounds: [
      {
        id: 'p-pen',
        symbol: 'p',
        name: 'pen',
        description: 'Voiceless bilabial plosive.',
        descriptionVi: 'Âm "p" bật hơi (vô thanh). Mím môi rồi bật mạnh luồng hơi.',
        youtubeUrl: 'https://www.youtube.com/watch?v=AZRREr7DqqM',
        ttsValue: 'puh',
        examples: [ 
            { word: 'pen', transcription: '/pen/' },
            { word: 'pet', transcription: '/pet/' },
            { word: 'pig', transcription: '/pɪɡ/' },
            { word: 'pot', transcription: '/pɒt/' },
            { word: 'pan', transcription: '/pæn/' },
            { word: 'park', transcription: '/pɑːrk/' },
            { word: 'paper', transcription: '/ˈpeɪpər/' },
            { word: 'people', transcription: '/ˈpiːpl/' },
            { word: 'happy', transcription: '/ˈhæpi/' },
            { word: 'stop', transcription: '/stɒp/' }
        ]
      },
      {
        id: 'b-bad',
        symbol: 'b',
        name: 'bad',
        description: 'Voiced bilabial plosive.',
        descriptionVi: 'Âm "b" (hữu thanh). Mím môi rồi phát âm, dây thanh quản rung.',
        youtubeUrl: 'https://www.youtube.com/watch?v=yP7aCKO6bTE',
        ttsValue: 'buh',
        examples: [ 
            { word: 'bad', transcription: '/bæd/' },
            { word: 'bag', transcription: '/bæɡ/' },
            { word: 'bed', transcription: '/bed/' },
            { word: 'big', transcription: '/bɪɡ/' },
            { word: 'box', transcription: '/bɒks/' },
            { word: 'boy', transcription: '/bɔɪ/' },
            { word: 'book', transcription: '/bʊk/' },
            { word: 'ball', transcription: '/bɔːl/' },
            { word: 'bird', transcription: '/bɜːrd/' },
            { word: 'baby', transcription: '/ˈbeɪbi/' }
        ]
      },
      {
        id: 't-tea',
        symbol: 't',
        name: 'tea',
        description: 'Voiceless alveolar plosive.',
        descriptionVi: 'Âm "t" (vô thanh). Đầu lưỡi chạm chân răng trên rồi bật mạnh.',
        youtubeUrl: 'https://www.youtube.com/watch?v=0T1QYByMxrs',
        ttsValue: 'tuh',
        examples: [ 
            { word: 'tea', transcription: '/tiː/' },
            { word: 'top', transcription: '/tɒp/' },
            { word: 'ten', transcription: '/ten/' },
            { word: 'two', transcription: '/tuː/' },
            { word: 'take', transcription: '/teɪk/' },
            { word: 'time', transcription: '/taɪm/' },
            { word: 'tell', transcription: '/tel/' },
            { word: 'talk', transcription: '/tɔːk/' },
            { word: 'table', transcription: '/ˈteɪbl/' },
            { word: 'water', transcription: '/ˈwɔːtər/' }
        ]
      },
      {
        id: 'd-dog',
        symbol: 'd',
        name: 'dog',
        description: 'Voiced alveolar plosive.',
        descriptionVi: 'Âm "d" (hữu thanh). Giống "đ" nhưng lưỡi chạm chân răng trên.',
        youtubeUrl: 'https://www.youtube.com/watch?v=qA5ZYC89oso',
        ttsValue: 'duh',
        examples: [ 
            { word: 'dog', transcription: '/dɒɡ/' },
            { word: 'day', transcription: '/deɪ/' },
            { word: 'do', transcription: '/duː/' },
            { word: 'did', transcription: '/dɪd/' },
            { word: 'dad', transcription: '/dæd/' },
            { word: 'door', transcription: '/dɔːr/' },
            { word: 'desk', transcription: '/desk/' },
            { word: 'duck', transcription: '/dʌk/' },
            { word: 'dark', transcription: '/dɑːrk/' },
            { word: 'doctor', transcription: '/ˈdɒktər/' }
        ]
      },
      {
        id: 'ch-cheap',
        symbol: 'tʃ',
        name: 'cheap',
        description: 'Voiceless post-alveolar affricate.',
        descriptionVi: 'Âm "ch" (vô thanh). Bắt đầu như "t", kết thúc như "sh". Giống "ch" tiếng Việt nhưng bật hơi mạnh hơn.',
        youtubeUrl: 'https://www.youtube.com/watch?v=PykxZ5kkrjs',
        ttsValue: 'ch',
        examples: [
          { word: 'cheap', transcription: '/tʃiːp/' },
          { word: 'choose', transcription: '/tʃuːz/' },
          { word: 'child', transcription: '/tʃaɪld/' },
          { word: 'catch', transcription: '/kætʃ/' },
          { word: 'watch', transcription: '/wɒtʃ/' },
          { word: 'future', transcription: '/ˈfjuːtʃər/' },
          { word: 'nature', transcription: '/ˈneɪtʃər/' },
          { word: 'question', transcription: '/ˈkwestʃən/' },
          { word: 'rich', transcription: '/rɪtʃ/' },
          { word: 'teacher', transcription: '/ˈtiːtʃər/' }
        ]
      },
      {
        id: 'j-jeep',
        symbol: 'dʒ',
        name: 'jeep',
        description: 'Voiced post-alveolar affricate.',
        descriptionVi: 'Âm "d" (hữu thanh). Bắt đầu như "d", kết thúc như "zh". Giống "gi" trong tiếng Việt miền Nam, nhưng bật mạnh.',
        youtubeUrl: 'https://www.youtube.com/watch?v=0IeQmGdo7gQ',
        ttsValue: 'j',
        examples: [
          { word: 'jeep', transcription: '/dʒiːp/' },
          { word: 'job', transcription: '/dʒɒb/' },
          { word: 'joke', transcription: '/dʒəʊk/' },
          { word: 'jump', transcription: '/dʒʌmp/' },
          { word: 'judge', transcription: '/dʒʌdʒ/' },
          { word: 'age', transcription: '/eɪdʒ/' },
          { word: 'large', transcription: '/lɑːrdʒ/' },
          { word: 'bridge', transcription: '/brɪdʒ/' },
          { word: 'language', transcription: '/ˈlæŋɡwɪdʒ/' },
          { word: 'enjoy', transcription: '/ɪnˈdʒɔɪ/' }
        ]
      },
      {
        id: 'k-cat',
        symbol: 'k',
        name: 'key',
        description: 'Voiceless velar plosive.',
        descriptionVi: 'Âm "k" (vô thanh). Cuống lưỡi chặn hơi rồi bật mạnh.',
        youtubeUrl: 'https://www.youtube.com/watch?v=d1jyIpAmLe8',
        ttsValue: 'kuh',
        examples: [ 
            { word: 'key', transcription: '/kiː/' },
            { word: 'cat', transcription: '/kæt/' },
            { word: 'car', transcription: '/kɑːr/' },
            { word: 'cup', transcription: '/kʌp/' },
            { word: 'can', transcription: '/kæn/' },
            { word: 'cake', transcription: '/keɪk/' },
            { word: 'coat', transcription: '/kəʊt/' },
            { word: 'cook', transcription: '/kʊk/' },
            { word: 'cool', transcription: '/kuːl/' },
            { word: 'chicken', transcription: '/ˈtʃɪkɪn/' }
        ]
      },
      {
        id: 'g-go',
        symbol: 'g',
        name: 'go',
        description: 'Voiced velar plosive.',
        descriptionVi: 'Âm "g" (hữu thanh). Giống "g" tiếng Việt, rung dây thanh quản.',
        youtubeUrl: 'https://www.youtube.com/watch?v=9eAqj9EfeK0',
        ttsValue: 'guh',
        examples: [ 
            { word: 'go', transcription: '/ɡəʊ/' },
            { word: 'get', transcription: '/ɡet/' },
            { word: 'got', transcription: '/ɡɒt/' },
            { word: 'gas', transcription: '/ɡæs/' },
            { word: 'give', transcription: '/ɡɪv/' },
            { word: 'good', transcription: '/ɡʊd/' },
            { word: 'game', transcription: '/ɡeɪm/' },
            { word: 'gold', transcription: '/ɡəʊld/' },
            { word: 'girl', transcription: '/ɡɜːrl/' },
            { word: 'guitar', transcription: '/ɡɪˈtɑːr/' }
        ]
      },
      { id: 'f-fish', symbol: 'f', name: 'fish', description: 'Voiceless labiodental fricative.', descriptionVi: 'Âm "f" (vô thanh). Răng trên chạm môi dưới, thổi hơi.', youtubeUrl: 'https://www.youtube.com/watch?v=vE12RFyH-hY', ttsValue: 'fuh', examples: [
          {word: 'fish', transcription: '/fɪʃ/'},
          {word: 'fan', transcription: '/fæn/'},
          {word: 'food', transcription: '/fuːd/'},
          {word: 'four', transcription: '/fɔːr/'},
          {word: 'five', transcription: '/faɪv/'},
          {word: 'face', transcription: '/feɪs/'},
          {word: 'fire', transcription: '/ˈfaɪər/'},
          {word: 'fly', transcription: '/flaɪ/'},
          {word: 'foot', transcription: '/fʊt/'},
          {word: 'fine', transcription: '/faɪn/'}
      ]},
      { id: 'v-van', symbol: 'v', name: 'van', description: 'Voiced labiodental fricative.', descriptionVi: 'Âm "v" (hữu thanh). Răng trên chạm môi dưới, rung dây thanh quản.', youtubeUrl: 'https://www.youtube.com/watch?v=mO04G0v5a_c', ttsValue: 'vv', examples: [
          {word: 'van', transcription: '/væn/'},
          {word: 'very', transcription: '/ˈveri/'},
          {word: 'voice', transcription: '/vɔɪs/'},
          {word: 'view', transcription: '/vjuː/'},
          {word: 'visit', transcription: '/ˈvɪzɪt/'},
          {word: 'vow', transcription: '/vaʊ/'},
          {word: 'vote', transcription: '/vəʊt/'},
          {word: 'vest', transcription: '/vest/'},
          {word: 'vase', transcription: '/veɪs/'},
          {word: 'level', transcription: '/ˈlevl/'}
      ]},
      { id: 'th-thin', symbol: 'θ', name: 'thin', description: 'Voiceless dental fricative.', descriptionVi: 'Âm "th" (vô thanh). Đầu lưỡi đặt giữa hai hàm răng, thổi hơi nhẹ.', youtubeUrl: 'https://www.youtube.com/watch?v=b4Aj3k65HSo', ttsValue: 'thin', examples: [
          {word: 'thin', transcription: '/θɪn/'},
          {word: 'thick', transcription: '/θɪk/'},
          {word: 'think', transcription: '/θɪŋk/'},
          {word: 'thank', transcription: '/θæŋk/'},
          {word: 'thing', transcription: '/θɪŋ/'},
          {word: 'three', transcription: '/θriː/'},
          {word: 'thief', transcription: '/θiːf/'},
          {word: 'bath', transcription: '/bɑːθ/'},
          {word: 'math', transcription: '/mæθ/'},
          {word: 'both', transcription: '/bəʊθ/'}
      ]},
      { id: 'th-this', symbol: 'ð', name: 'this', description: 'Voiced dental fricative.', descriptionVi: 'Âm "th" (hữu thanh). Đầu lưỡi đặt giữa hai hàm răng, phát âm rung.', youtubeUrl: 'https://www.youtube.com/watch?v=tu1t3Fn5Lw8', ttsValue: 'this', examples: [
          {word: 'this', transcription: '/ðɪs/'},
          {word: 'that', transcription: '/ðæt/'},
          {word: 'these', transcription: '/ðiːz/'},
          {word: 'those', transcription: '/ðəʊz/'},
          {word: 'them', transcription: '/ðem/'},
          {word: 'then', transcription: '/ðen/'},
          {word: 'there', transcription: '/ðeər/'},
          {word: 'mother', transcription: '/ˈmʌðər/'},
          {word: 'father', transcription: '/ˈfɑːðər/'},
          {word: 'brother', transcription: '/ˈbrʌðər/'}
      ]},
      { id: 's-see', symbol: 's', name: 'see', description: 'Voiceless alveolar fricative.', descriptionVi: 'Âm "s" (vô thanh). Hai hàm răng khép hờ, thổi hơi qua kẽ răng.', youtubeUrl: 'https://www.youtube.com/watch?v=QtH3vRXmvvo', ttsValue: 'suh', examples: [
          {word: 'see', transcription: '/siː/'},
          {word: 'say', transcription: '/seɪ/'},
          {word: 'sit', transcription: '/sɪt/'},
          {word: 'sun', transcription: '/sʌn/'},
          {word: 'so', transcription: '/səʊ/'},
          {word: 'some', transcription: '/sʌm/'},
          {word: 'same', transcription: '/seɪm/'},
          {word: 'song', transcription: '/sɒŋ/'},
          {word: 'soon', transcription: '/suːn/'},
          {word: 'yes', transcription: '/jes/'}
      ]},
      { id: 'z-zoo', symbol: 'z', name: 'zoo', description: 'Voiced alveolar fricative.', descriptionVi: 'Âm "z" (hữu thanh). Giống "s" nhưng rung dây thanh quản (như tiếng ong kêu).', youtubeUrl: 'https://www.youtube.com/watch?v=o1ZvmX80t7Q', ttsValue: 'zz', examples: [
          {word: 'zoo', transcription: '/zuː/'},
          {word: 'zero', transcription: '/ˈzɪərəʊ/'},
          {word: 'zebra', transcription: '/ˈziːbrə/'},
          {word: 'zone', transcription: '/zəʊn/'},
          {word: 'zip', transcription: '/zɪp/'},
          {word: 'lazy', transcription: '/ˈleɪzi/'},
          {word: 'crazy', transcription: '/ˈkreɪzi/'},
          {word: 'easy', transcription: '/ˈiːzi/'},
          {word: 'busy', transcription: '/ˈbɪzi/'},
          {word: 'music', transcription: '/ˈmjuːzɪk/'}
      ]},
      { id: 'sh-shoe', symbol: 'ʃ', name: 'shoe', description: 'Voiceless post-alveolar fricative.', descriptionVi: 'Âm "sh" (vô thanh). Tròn môi, cong lưỡi, thổi hơi mạnh (như "s" nặng).', youtubeUrl: 'https://www.youtube.com/watch?v=NF92RdZC6wE', ttsValue: 'shh', examples: [
          {word: 'shoe', transcription: '/ʃuː/'},
          {word: 'she', transcription: '/ʃiː/'},
          {word: 'ship', transcription: '/ʃɪp/'},
          {word: 'shop', transcription: '/ʃɒp/'},
          {word: 'show', transcription: '/ʃəʊ/'},
          {word: 'shirt', transcription: '/ʃɜːrt/'},
          {word: 'share', transcription: '/ʃeər/'},
          {word: 'fish', transcription: '/fɪʃ/'},
          {word: 'cash', transcription: '/kæʃ/'},
          {word: 'wish', transcription: '/wɪʃ/'}
      ]},
      { id: 'zh-television', symbol: 'ʒ', name: 'vision', description: 'Voiced post-alveolar fricative.', descriptionVi: 'Âm "zh" (hữu thanh). Tròn môi, cong lưỡi, rung dây thanh quản (như "gi").', youtubeUrl: 'https://www.youtube.com/watch?v=bTxeAiBF61I', ttsValue: 'vision', examples: [
          {word: 'vision', transcription: '/ˈvɪʒn/'},
          {word: 'television', transcription: '/ˈtelɪvɪʒn/'},
          {word: 'measure', transcription: '/ˈmeʒər/'},
          {word: 'pleasure', transcription: '/ˈpleʒər/'},
          {word: 'leisure', transcription: '/ˈleʒər/'},
          {word: 'treasure', transcription: '/ˈtreʒər/'},
          {word: 'usual', transcription: '/ˈjuːʒuəl/'},
          {word: 'casual', transcription: '/ˈkæʒuəl/'},
          {word: 'decision', transcription: '/dɪˈsɪʒn/'},
          {word: 'garage', transcription: '/ˈɡærɑːʒ/'}
      ]},
      { id: 'h-hat', symbol: 'h', name: 'hat', description: 'Voiceless glottal fricative.', descriptionVi: 'Âm "h" (vô thanh). Đẩy hơi nhẹ từ cổ họng.', youtubeUrl: 'https://www.youtube.com/watch?v=DM_gN6imoC8', ttsValue: 'huh', examples: [
          {word: 'hat', transcription: '/hæt/'},
          {word: 'hot', transcription: '/hɒt/'},
          {word: 'he', transcription: '/hiː/'},
          {word: 'his', transcription: '/hɪz/'},
          {word: 'home', transcription: '/həʊm/'},
          {word: 'house', transcription: '/haʊs/'},
          {word: 'hand', transcription: '/hænd/'},
          {word: 'head', transcription: '/hed/'},
          {word: 'help', transcription: '/help/'},
          {word: 'hello', transcription: '/həˈləʊ/'}
      ]},
      { id: 'm-man', symbol: 'm', name: 'man', description: 'Bilabial nasal.', descriptionVi: 'Âm "m" (mũi). Mím môi, hơi đi qua mũi.', youtubeUrl: 'https://www.youtube.com/watch?v=0Te4Us8Tsv8', ttsValue: 'mm', examples: [
          {word: 'man', transcription: '/mæn/'},
          {word: 'map', transcription: '/mæp/'},
          {word: 'me', transcription: '/miː/'},
          {word: 'my', transcription: '/maɪ/'},
          {word: 'mom', transcription: '/mɒm/'},
          {word: 'make', transcription: '/meɪk/'},
          {word: 'more', transcription: '/mɔːr/'},
          {word: 'moon', transcription: '/muːn/'},
          {word: 'month', transcription: '/mʌnθ/'},
          {word: 'time', transcription: '/taɪm/'}
      ]},
      { id: 'n-now', symbol: 'n', name: 'now', description: 'Alveolar nasal.', descriptionVi: 'Âm "n" (mũi). Đầu lưỡi chạm chân răng trên, hơi đi qua mũi.', youtubeUrl: 'https://www.youtube.com/watch?v=qkgucMjv4T0', ttsValue: 'nn', examples: [
          {word: 'now', transcription: '/naʊ/'},
          {word: 'no', transcription: '/nəʊ/'},
          {word: 'not', transcription: '/nɒt/'},
          {word: 'new', transcription: '/njuː/'},
          {word: 'name', transcription: '/neɪm/'},
          {word: 'night', transcription: '/naɪt/'},
          {word: 'know', transcription: '/nəʊ/'},
          {word: 'nice', transcription: '/naɪs/'},
          {word: 'nine', transcription: '/naɪn/'},
          {word: 'sun', transcription: '/sʌn/'}
      ]},
      { id: 'ng-sing', symbol: 'ŋ', name: 'sing', description: 'Velar nasal.', descriptionVi: 'Âm "ng" (mũi). Cuống lưỡi chạm ngạc mềm, hơi đi qua mũi.', youtubeUrl: '', ttsValue: 'song', examples: [
          {word: 'sing', transcription: '/sɪŋ/'},
          {word: 'song', transcription: '/sɒŋ/'},
          {word: 'long', transcription: '/lɒŋ/'},
          {word: 'wrong', transcription: '/rɒŋ/'},
          {word: 'king', transcription: '/kɪŋ/'},
          {word: 'ring', transcription: '/rɪŋ/'},
          {word: 'thing', transcription: '/θɪŋ/'},
          {word: 'bring', transcription: '/brɪŋ/'},
          {word: 'morning', transcription: '/ˈmɔːrnɪŋ/'},
          {word: 'English', transcription: '/ˈɪŋɡlɪʃ/'}
      ]},
      { id: 'l-love', symbol: 'l', name: 'love', description: 'Alveolar lateral approximant.', descriptionVi: 'Âm "l". Đầu lưỡi chạm chân răng trên.', youtubeUrl: 'https://www.youtube.com/watch?v=CwWLgmMk0Z0', ttsValue: 'low', examples: [
          {word: 'love', transcription: '/lʌv/'},
          {word: 'like', transcription: '/laɪk/'},
          {word: 'life', transcription: '/laɪf/'},
          {word: 'look', transcription: '/lʊk/'},
          {word: 'long', transcription: '/lɒŋ/'},
          {word: 'little', transcription: '/ˈlɪtl/'},
          {word: 'late', transcription: '/leɪt/'},
          {word: 'lunch', transcription: '/lʌntʃ/'},
          {word: 'lemon', transcription: '/ˈlemən/'},
          {word: 'ball', transcription: '/bɔːl/'}
      ]},
      { id: 'r-red', symbol: 'r', name: 'red', description: 'Alveolar approximant.', descriptionVi: 'Âm "r". Lưỡi cong ngược vào trong, không chạm vòm miệng.', youtubeUrl: 'https://www.youtube.com/watch?v=Lxuo14hjP_8', ttsValue: 'r-red', examples: [
          {word: 'red', transcription: '/red/'},
          {word: 'run', transcription: '/rʌn/'},
          {word: 'rain', transcription: '/reɪn/'},
          {word: 'right', transcription: '/raɪt/'},
          {word: 'room', transcription: '/ruːm/'},
          {word: 'ready', transcription: '/ˈredi/'},
          {word: 'read', transcription: '/riːd/'},
          {word: 'road', transcription: '/rəʊd/'},
          {word: 'rose', transcription: '/rəʊz/'},
          {word: 'car', transcription: '/kɑːr/'}
      ]},
      { id: 'w-wet', symbol: 'w', name: 'wet', description: 'Labio-velar approximant.', descriptionVi: 'Âm "w". Tròn môi rồi mở nhanh (như "uê").', youtubeUrl: 'https://www.youtube.com/watch?v=HzhPB1hXG-o', ttsValue: 'wuh', examples: [
          {word: 'wet', transcription: '/wet/'},
          {word: 'win', transcription: '/wɪn/'},
          {word: 'wait', transcription: '/weɪt/'},
          {word: 'walk', transcription: '/wɔːk/'},
          {word: 'want', transcription: '/wɒnt/'},
          {word: 'water', transcription: '/ˈwɔːtər/'},
          {word: 'what', transcription: '/wɒt/'},
          {word: 'where', transcription: '/weər/'},
          {word: 'why', transcription: '/waɪ/'},
          {word: 'week', transcription: '/wiːk/'}
      ]},
      { id: 'j-yes', symbol: 'j', name: 'yes', description: 'Palatal approximant.', descriptionVi: 'Âm "d" (như "d" miền Nam). Thân lưỡi nâng lên chạm ngạc cứng.', youtubeUrl: 'https://www.youtube.com/watch?v=_Fi9E6Yw-qg', ttsValue: 'yuh', examples: [
          {word: 'yes', transcription: '/jes/'},
          {word: 'you', transcription: '/juː/'},
          {word: 'yellow', transcription: '/ˈjeləʊ/'},
          {word: 'year', transcription: '/jɪər/'},
          {word: 'young', transcription: '/jʌŋ/'},
          {word: 'yesterday', transcription: '/ˈjestərdeɪ/'},
          {word: 'use', transcription: '/juːz/'},
          {word: 'music', transcription: '/ˈmjuːzɪk/'},
          {word: 'student', transcription: '/ˈstjuːdnt/'},
          {word: 'university', transcription: '/ˌjuːnɪˈvɜːrsəti/'}
      ]}
    ]
  }
];

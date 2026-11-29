import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { getToeicTestById, TOEIC_TESTS } from '../src/data/toeic';
import { isLikelyPipeTable, joinWrappedPassageLines, ToeicPassageRenderer } from '../src/components/toeic/ToeicPassageRenderer';

test('joins source line wraps into readable passage text without losing blank markers', () => {
  const paragraph = joinWrappedPassageLines([
    'Come to the Maxley Heights Center for Horticulture and learn how to create a beautiful,',
    'eco-friendly garden for your home or business. [131] _____ We will teach you how to plant a rain',
    'garden, which is simply a shallow sunken garden'
  ]);

  assert.equal(
    paragraph,
    'Come to the Maxley Heights Center for Horticulture and learn how to create a beautiful, eco-friendly garden for your home or business. [131] _____ We will teach you how to plant a rain garden, which is simply a shallow sunken garden'
  );
  assert.ok(!paragraph.includes('\n'));
});

test('distinguishes real schedules from two-column article text', () => {
  assert.equal(
    isLikelyPipeTable([
      'Winnipeg | Toulouse',
      '7:00 A.M. | 2:00 P.M.',
      '8:00 A.M. | 3:00 P.M.'
    ]),
    true
  );

  assert.equal(
    isLikelyPipeTable([
      'Shipping Disruptions | investors, and government officials to',
      'SINGAPORE (6 June)-Recently, | discuss solutions to this problem," said'
    ]),
    false
  );
});

test('Shipping Disruptions renders as continuous article text and the Winnipeg timetable stays a table', () => {
  const test02 = getToeicTestById('ets-2024-test-02');
  assert.ok(test02);
  const shipping = test02.parts.find(part => part.partNumber === 7)?.groups.find(group => group.id === 'ets24-t2-p7-g9');
  assert.ok(shipping?.passageText);
  const shippingHtml = renderToStaticMarkup(
    React.createElement(ToeicPassageRenderer, { passageText: shipping.passageText, part: 7 })
  );
  assert.ok(shippingHtml.includes('toeic-doc-paragraph'));
  assert.ok(shippingHtml.includes('suppliers risk triggering customer dissatisfaction.'));
  assert.ok(shippingHtml.includes('business partners, investors, and government officials'));
  assert.ok(!shippingHtml.includes('toeic-doc-columns'));
  assert.ok(!shippingHtml.includes('<table'));

  const schedule = getToeicTestById('ets-2024-test-01');
  assert.ok(schedule);
  const timetable = schedule.parts.find(part => part.partNumber === 7)?.groups.find(group => group.id === 'ets2024test01-p7-g2');
  assert.ok(timetable?.passageText);
  const scheduleHtml = renderToStaticMarkup(
    React.createElement(ToeicPassageRenderer, { passageText: timetable.passageText, part: 7 })
  );
  assert.ok(scheduleHtml.includes('<table'));
  assert.ok(scheduleHtml.includes('Winnipeg'));
  assert.ok(scheduleHtml.includes('Toulouse'));
});

test('renders the Fatior survey and Fowler receipt as complete aligned data tables', () => {
  const test02 = getToeicTestById('ets-2024-test-02');
  assert.ok(test02);
  const groups = test02.parts.find(part => part.partNumber === 7)?.groups;
  const survey = groups?.find(group => group.id === 'ets24-t2-p7-g11')?.passageText;
  const receipt = groups?.find(group => group.id === 'ets24-t2-p7-g13')?.passageText;
  assert.ok(survey);
  assert.ok(receipt);

  const surveyHtml = renderToStaticMarkup(
    React.createElement(ToeicPassageRenderer, { passageText: survey, part: 7 })
  );
  assert.ok(surveyHtml.includes('<table'));
  assert.ok(surveyHtml.includes('Lemon'));
  assert.ok(surveyHtml.includes('Peanut Brittle'));
  assert.ok(surveyHtml.includes('Sweetness'));

  const receiptHtml = renderToStaticMarkup(
    React.createElement(ToeicPassageRenderer, { passageText: receipt, part: 7 })
  );
  assert.ok(receiptHtml.includes('<table'));
  assert.ok(receiptHtml.includes('Quantity'));
  assert.ok(receiptHtml.includes('Gel pens (blue)'));
  assert.ok(receiptHtml.includes('$152.00'));
  assert.ok(!receiptHtml.includes('toeic-doc-columns'));
});

test('renders extracted article columns as continuous reading columns, not paired table rows', () => {
  const html = renderToStaticMarkup(
    React.createElement(ToeicPassageRenderer, {
      passageText: 'A long newspaper headline has several words | the second column starts here\nFirst column continues | second column continues',
      part: 7
    })
  );
  const leftColumnEnd = html.indexOf('First column continues');
  const rightColumnStart = html.indexOf('the second column starts here');
  assert.ok(html.includes('toeic-doc-columns-column'));
  assert.ok(leftColumnEnd < rightColumnStart);
});

test('keeps TOEIC Reading documents in their actual shapes across the ten ETS sets', () => {
  const sampleGroups = [
    ['ets-2024-test-01', 'ets2024test01-p7-g2'],
    ['ets-2024-test-02', 'ets24-t2-p7-g11'],
    ['ets-2024-test-02', 'ets24-t2-p7-g13'],
    ['ets-2024-test-04', 'ets24-t4-p7-g12'],
    ['ets-2024-test-05', 'ets24-t5-p7-g13'],
    ['ets-2024-test-06', 'ets24-t6-p7-g15'],
    ['ets-2024-test-07', 'ets24-t7-p7-g14'],
    ['ets-2024-test-08', 'ets24-t8-p7-g3'],
    ['ets-2024-test-08', 'ets24-t8-p7-g11'],
    ['ets-2024-test-09', 'ets24-t9-p7-g9'],
    ['ets-2024-test-09', 'ets24-t9-p7-g13'],
    ['ets-2024-test-09', 'ets24-t9-p7-g14'],
    ['ets-2024-test-10', 'ets24-t10-p7-g13'],
  ] as const;

  for (const [testId, groupId] of sampleGroups) {
    const testDefinition = getToeicTestById(testId);
    const passage = testDefinition?.parts.find(part => part.partNumber === 7)?.groups
      .find(group => group.id === groupId)?.passageText;
    assert.ok(passage, `${testId} ${groupId} passage exists`);
    const html = renderToStaticMarkup(
      React.createElement(ToeicPassageRenderer, { passageText: passage, part: 7 })
    );
    assert.ok(html.includes('<table'), `${testId} ${groupId} should render its schedule or data table`);
  }
});

test('renders the River Thames order confirmation as aligned key/value fields', () => {
  const test03 = getToeicTestById('ets-2024-test-03');
  assert.ok(test03);
  const booking = test03.parts.find(part => part.partNumber === 7)?.groups
    .find(group => group.id === 'ets24-t3-p7-g4')?.passageText;
  assert.ok(booking);
  const html = renderToStaticMarkup(
    React.createElement(ToeicPassageRenderer, { passageText: booking, part: 7 })
  );
  assert.ok(html.includes('toeic-doc-fields'));
  assert.ok(html.includes('Confirmation Code'));
  assert.ok(html.includes('H102057'));
  assert.ok(html.includes('Credit card ending in 1037'));
});

test('renders the Ogden report as readable article columns and the book schedule as a list', () => {
  const test03 = getToeicTestById('ets-2024-test-03');
  assert.ok(test03);
  const groups = test03.parts.find(part => part.partNumber === 7)?.groups;
  const article = groups?.find(group => group.id === 'ets24-t3-p7-g12')?.passageText;
  const bookClub = groups?.find(group => group.id === 'ets24-t3-p7-g13')?.passageText;
  assert.ok(article);
  assert.ok(bookClub);
  const articleHtml = renderToStaticMarkup(
    React.createElement(ToeicPassageRenderer, { passageText: article, part: 7 })
  );
  assert.ok(articleHtml.includes('easy-to-use app'));
  assert.ok(articleHtml.includes('whenever and wherever I want'));
  assert.ok(!articleHtml.includes('toeic-doc-columns'));

  const bookClubHtml = renderToStaticMarkup(
    React.createElement(ToeicPassageRenderer, { passageText: bookClub, part: 7 })
  );
  assert.ok(bookClubHtml.includes('toeic-doc-list'));
  assert.ok(bookClubHtml.includes('Due North: Adventures in Alaska'));
});

test('renders timestamped chat messages as separate speaker bubbles', () => {
  const test03 = getToeicTestById('ets-2024-test-03');
  assert.ok(test03);
  const chat = test03.parts.find(part => part.partNumber === 7)?.groups
    .find(group => group.id === 'ets24-t3-p7-g10')?.passageText;
  assert.ok(chat);
  const html = renderToStaticMarkup(
    React.createElement(ToeicPassageRenderer, { passageText: chat, part: 7 })
  );
  assert.equal((html.match(/toeic-doc-chat-item/g) ?? []).length, 8);
  assert.ok(html.includes('toeic-doc-chat-bubble'));
  assert.ok(html.includes('Marcus Steuber'));
  assert.ok(html.includes('10:41 A.M.'));
  assert.ok(html.includes('we need to have some viable solutions before'));
});

test('keeps the Woolf Flooring email, survey response, and consultant report as three complete documents', () => {
  const test03 = getToeicTestById('ets-2024-test-03');
  assert.ok(test03);
  const passage = test03.parts.find(part => part.partNumber === 7)?.groups
    .find(group => group.id === 'ets24-t3-p7-g15')?.passageText;
  assert.ok(passage);
  const html = renderToStaticMarkup(
    React.createElement(ToeicPassageRenderer, { passageText: passage, part: 7 })
  );
  assert.equal((html.match(/class="toeic-doc-card"/g) ?? []).length, 3);
  assert.equal((html.match(/class="toeic-doc-type-badge"/g) ?? []).length, 3);
  assert.ok(html.includes('Woolf Flooring Cost-Savings Survey'));
  assert.ok(html.includes('company-wide e-mail to explain it.'));
  assert.ok(html.includes('Miyoko Consulting'));
  assert.ok(html.includes('<h4 class="toeic-doc-heading">Woolf Flooring Report Summary</h4>'));
  assert.equal((html.match(/class="toeic-doc-ordered-list"/g) ?? []).length, 1);
  assert.equal((html.match(/<li>/g) ?? []).length, 4);
  assert.ok(html.includes('personal protective equipment could be used more than once.'));
  assert.ok(!html.includes('alsc'));
});

test('restores interleaved two-column articles and keeps multi-document groups separated', () => {
  const samples = [
    ['ets-2024-test-04', 'ets24-t4-p7-g13', 3],
    ['ets-2024-test-05', 'ets24-t5-p7-g13', 3],
    ['ets-2024-test-05', 'ets24-t5-p7-g15', 3],
    ['ets-2024-test-08', 'ets24-t8-p7-g13', 3],
    ['ets-2024-test-10', 'ets24-t10-p7-g15', 3],
  ] as const;

  for (const [testId, groupId, documentCount] of samples) {
    const testDefinition = getToeicTestById(testId);
    const passage = testDefinition?.parts.find(part => part.partNumber === 7)?.groups
      .find(group => group.id === groupId)?.passageText;
    assert.ok(passage, `${testId} ${groupId} exists`);

    const html = renderToStaticMarkup(
      React.createElement(ToeicPassageRenderer, { passageText: passage, part: 7 })
    );
    assert.equal((html.match(/class="toeic-doc-card"/g) ?? []).length, documentCount, `${groupId} document count`);
    assert.ok(!html.includes('toeic-doc-columns'), `${groupId} article paragraphs must not be split into accidental columns`);
    assert.ok(!html.includes(' | '), `${groupId} should not expose extraction separators`);
  }
});

test('renders the Pirate’s Bounty purchase order with aligned five-column item data and totals', () => {
  const testDefinition = getToeicTestById('ets-2024-test-05');
  const passage = testDefinition?.parts.find(part => part.partNumber === 7)?.groups
    .find(group => group.id === 'ets24-t5-p7-g12')?.passageText;
  assert.ok(passage);

  const html = renderToStaticMarkup(
    React.createElement(ToeicPassageRenderer, { passageText: passage, part: 7 })
  );
  const tables = html.match(/<table class="toeic-doc-table">/g) ?? [];
  assert.equal(tables.length, 2, 'vendor/ship-to and item rows should be aligned tables');
  assert.ok(html.includes('<th>ITEM NUMBER</th>'));
  assert.ok(html.includes('<th>QUANTITY</th>'));
  assert.ok(html.includes('data-label="QUANTITY">1</td>'));
  assert.ok(html.includes('$6,400.00'));
  assert.ok(html.includes('$960.00'));
  assert.ok(html.includes('$7,360.00'));
  assert.equal((html.match(/class="toeic-doc-card"/g) ?? []).length, 2, 'the reply e-mail is a separate document');
});

test('keeps inserted Part 7 sentence positions readable in restored articles', () => {
  const testDefinition = getToeicTestById('ets-2024-test-09');
  const groups = testDefinition?.parts.find(part => part.partNumber === 7)?.groups;
  const hibiscus = groups?.find(group => group.id === 'ets24-t9-p7-g5')?.passageText;
  const railway = groups?.find(group => group.id === 'ets24-t9-p7-g10')?.passageText;
  assert.ok(hibiscus);
  assert.ok(railway);

  for (const passage of [hibiscus, railway]) {
    const html = renderToStaticMarkup(
      React.createElement(ToeicPassageRenderer, { passageText: passage, part: 7 })
    );
    assert.ok(html.includes('[1]'));
    assert.ok(html.includes('[4]'));
    assert.ok(!html.includes('toeic-doc-columns'));
  }
  assert.ok(hibiscus.includes('decided to operate its own container ship'));
  assert.ok(railway.includes('130 kilometers per hour and will produce far less pollution'));
});

test('preserves source boundaries for article, Web page, schedule, receipt, and form groups', () => {
  const samples = [
    ['ets-2024-test-02', 'ets24-t2-p7-g14', 3],
    ['ets-2024-test-06', 'ets24-t6-p7-g12', 2],
    ['ets-2024-test-08', 'ets24-t8-p7-g11', 2],
    ['ets-2024-test-09', 'ets24-t9-p7-g13', 3],
    ['ets-2024-test-10', 'ets24-t10-p7-g4', 1],
  ] as const;

  for (const [testId, groupId, documentCount] of samples) {
    const testDefinition = getToeicTestById(testId);
    const passage = testDefinition?.parts.find(part => part.partNumber === 7)?.groups
      .find(group => group.id === groupId)?.passageText;
    assert.ok(passage, `${testId} ${groupId} exists`);

    const html = renderToStaticMarkup(
      React.createElement(ToeicPassageRenderer, { passageText: passage, part: 7 })
    );
    assert.equal((html.match(/class="toeic-doc-card"/g) ?? []).length, documentCount, `${groupId} document count`);
    assert.ok(!html.includes('toeic-doc-columns'), `${groupId} should not expose extraction columns`);
    assert.ok(!html.includes(' | '), `${groupId} should not expose source column delimiters`);
  }

  const form = getToeicTestById('ets-2024-test-10')?.parts.find(part => part.partNumber === 7)?.groups
    .find(group => group.id === 'ets24-t10-p7-g4')?.passageText;
  assert.ok(form);
  const formHtml = renderToStaticMarkup(
    React.createElement(ToeicPassageRenderer, { passageText: form, part: 7 })
  );
  assert.ok(formHtml.includes('toeic-doc-fields'));
  assert.ok(formHtml.includes('Educational Institution'));
  assert.ok(formHtml.includes('Assistant Store Manager'));
  assert.ok(formHtml.includes('<table'));
});

test('preserves ad contact fields and individual bank application fields', () => {
  const medillo = getToeicTestById('ets-2024-test-03')?.parts.find(part => part.partNumber === 7)?.groups
    .find(group => group.id === 'ets24-t3-p7-g1')?.passageText;
  const cortica = getToeicTestById('ets-2024-test-05')?.parts.find(part => part.partNumber === 7)?.groups
    .find(group => group.id === 'ets24-t5-p7-g4')?.passageText;
  assert.ok(medillo);
  assert.ok(cortica);

  const medilloHtml = renderToStaticMarkup(
    React.createElement(ToeicPassageRenderer, { passageText: medillo, part: 7 })
  );
  assert.ok(medilloHtml.includes('<h4 class="toeic-doc-heading">Medillo Shoes Celebrates Twenty Years in Cape Town!</h4>'));
  assert.ok(medilloHtml.includes('toeic-doc-fields'));
  assert.ok(medilloHtml.includes('021 555 0149'));
  assert.ok(medilloHtml.includes('www.medilloshoes.co.za'));

  const corticaHtml = renderToStaticMarkup(
    React.createElement(ToeicPassageRenderer, { passageText: cortica, part: 7 })
  );
  assert.ok(corticaHtml.includes('toeic-doc-fields'));
  assert.ok(corticaHtml.includes('Existing account number (if applicable)'));
  assert.ok(corticaHtml.includes('New account type'));
  assert.ok(corticaHtml.includes('Would you like to sign up for electronic communications?'));
  assert.ok(corticaHtml.includes('fwilkes@myemail.com.au'));
  assert.ok(corticaHtml.includes('Mailing address'));
  assert.ok(corticaHtml.includes('Phone number'));
  assert.ok(corticaHtml.includes('If you select'));
  assert.ok(!corticaHtml.includes('toeic-doc-columns'));
});

test('renders web pages with source paragraph breaks and section headings', () => {
  const sarah = getToeicTestById('ets-2024-test-03')?.parts.find(part => part.partNumber === 7)?.groups
    .find(group => group.id === 'ets24-t3-p7-g9')?.passageText;
  const elektroproof = getToeicTestById('ets-2024-test-06')?.parts.find(part => part.partNumber === 7)?.groups
    .find(group => group.id === 'ets24-t6-p7-g13')?.passageText;
  assert.ok(sarah);
  assert.ok(elektroproof);

  const sarahHtml = renderToStaticMarkup(
    React.createElement(ToeicPassageRenderer, { passageText: sarah, part: 7 })
  );
  assert.ok(sarahHtml.includes('<h4 class="toeic-doc-heading">What people are saying</h4>'));
  assert.ok(sarahHtml.includes('toeic-doc-paragraph'));
  assert.ok(sarahHtml.includes('Glen Liu, Perkins Real Estate'));
  assert.ok((sarahHtml.match(/class="toeic-doc-paragraph"/g) ?? []).length >= 6);

  const elektroproofHtml = renderToStaticMarkup(
    React.createElement(ToeicPassageRenderer, { passageText: elektroproof, part: 7 })
  );
  assert.equal((elektroproofHtml.match(/class="toeic-doc-card"/g) ?? []).length, 3);
  assert.equal((elektroproofHtml.match(/class="toeic-doc-type-badge">Email<\/span>/g) ?? []).length, 1);
  assert.ok(elektroproofHtml.includes('NOTE: Because of a dramatic increase in demand'));
  assert.ok(elektroproofHtml.includes('Jessica Nelson'));
  assert.ok((elektroproofHtml.match(/class="toeic-doc-paragraph"/g) ?? []).length >= 10);
});

test('separates the Test 5 job posting, flyer, and community article', () => {
  const passage = getToeicTestById('ets-2024-test-05')?.parts.find(part => part.partNumber === 7)?.groups
    .find(group => group.id === 'ets24-t5-p7-g14')?.passageText;
  assert.ok(passage);
  const html = renderToStaticMarkup(
    React.createElement(ToeicPassageRenderer, { passageText: passage, part: 7 })
  );
  assert.equal((html.match(/class="toeic-doc-card"/g) ?? []).length, 3);
  assert.ok(html.includes('Gallery Manager at Richard Lahiri Gallery in Cromwood'));
  assert.ok(html.includes('Summer Scene Arts Program'));
  assert.ok(html.includes('Cromwood Art Nights'));
  assert.ok(html.includes('Movies in Brady Park'));
  assert.equal((html.match(/class="toeic-doc-list"/g) ?? []).length, 1);
  assert.equal((html.match(/<li>/g) ?? []).length, 5);
  assert.ok(!html.includes('›osition'));
});

test('renders the Osawa event request as labeled form fields inside its website document', () => {
  const passage = getToeicTestById('ets-2024-test-02')?.parts.find(part => part.partNumber === 7)?.groups
    .find(group => group.id === 'ets24-t2-p7-g15')?.passageText;
  assert.ok(passage);
  const html = renderToStaticMarkup(
    React.createElement(ToeicPassageRenderer, { passageText: passage, part: 7 })
  );
  assert.equal((html.match(/class="toeic-doc-card"/g) ?? []).length, 3);
  assert.equal((html.match(/class="toeic-doc-fields"/g) ?? []).length, 1);
  assert.ok(html.includes('Company name'));
  assert.ok(html.includes('Location and date of event'));
  assert.ok(html.includes('Additional information'));
  assert.ok(!html.includes('toeic-doc-columns'));
});

test('renders the Stonerook profile as a three-column comparison table', () => {
  const passage = getToeicTestById('ets-2024-test-04')?.parts.find(part => part.partNumber === 7)?.groups
    .find(group => group.id === 'ets24-t4-p7-g14')?.passageText;
  assert.ok(passage);
  const html = renderToStaticMarkup(
    React.createElement(ToeicPassageRenderer, { passageText: passage, part: 7 })
  );
  assert.equal((html.match(/class="toeic-doc-table"/g) ?? []).length, 1);
  assert.ok(html.includes('<th>Current</th>'));
  assert.ok(html.includes('<th>Education</th>'));
  assert.ok(html.includes('<th>Professional</th>'));
  assert.equal((html.match(/<tbody><tr>/g) ?? []).length, 1);
  assert.equal((html.match(/<tr>/g) ?? []).length, 3);
  assert.ok(!html.includes('toeic-doc-columns'));
  assert.equal((html.match(/class="toeic-doc-type-badge">Trang web<\/span>/g) ?? []).length, 2);
  assert.equal((html.match(/class="toeic-doc-type-badge">Email<\/span>/g) ?? []).length, 1);
});

test('restores missing document boundaries across email, attachment, receipt, and website groups', () => {
  const sampleGroups = [
    ['ets-2024-test-03', 'ets24-t3-p7-g13', 3],
    ['ets-2024-test-03', 'ets24-t3-p7-g14', 3],
    ['ets-2024-test-04', 'ets24-t4-p7-g11', 2],
    ['ets-2024-test-06', 'ets24-t6-p7-g15', 3],
    ['ets-2024-test-07', 'ets24-t7-p7-g15', 3],
    ['ets-2024-test-08', 'ets24-t8-p7-g14', 3],
    ['ets-2024-test-09', 'ets24-t9-p7-g14', 3],
    ['ets-2024-test-09', 'ets24-t9-p7-g15', 3],
  ] as const;

  for (const [testId, groupId, documentCount] of sampleGroups) {
    const passage = getToeicTestById(testId)?.parts.find(part => part.partNumber === 7)?.groups
      .find(group => group.id === groupId)?.passageText;
    assert.ok(passage, `${testId} ${groupId} exists`);
    const html = renderToStaticMarkup(
      React.createElement(ToeicPassageRenderer, { passageText: passage, part: 7 })
    );
    assert.equal((html.match(/class="toeic-doc-card"/g) ?? []).length, documentCount, groupId);
    assert.ok(!html.includes('toeic-doc-columns'), `${groupId} has no extraction columns`);
  }

  const form = getToeicTestById('ets-2024-test-08')?.parts.find(part => part.partNumber === 7)?.groups
    .find(group => group.id === 'ets24-t8-p7-g14')?.passageText;
  const formHtml = renderToStaticMarkup(
    React.createElement(ToeicPassageRenderer, { passageText: form ?? '', part: 7 })
  );
  assert.ok(formHtml.includes('toeic-doc-fields'));
  assert.ok(formHtml.includes('Pickup location'));

  const receiptGroup = getToeicTestById('ets-2024-test-03')?.parts.find(part => part.partNumber === 7)?.groups
    .find(group => group.id === 'ets24-t3-p7-g14')?.passageText;
  const receiptHtml = renderToStaticMarkup(
    React.createElement(ToeicPassageRenderer, { passageText: receiptGroup ?? '', part: 7 })
  );
  assert.ok(receiptHtml.includes('toeic-doc-table'));
  assert.ok(receiptHtml.includes('£39.50'));
});

test('all test-bank Part 7 passages preserve document boundaries without extraction columns', () => {
  let groupsAudited = 0;
  for (const testDefinition of TOEIC_TESTS) {
    for (const part of testDefinition.parts.filter(candidate => candidate.partNumber === 7)) {
      for (const group of part.groups) {
        const passage = group.passageText ?? '';
        const html = renderToStaticMarkup(
          React.createElement(ToeicPassageRenderer, { passageText: passage, part: 7 })
        );
        const expectedDocuments = (passage.match(/\n\s*(?:---+|={3,})\s*\n/g) ?? []).length + 1;
        assert.equal(
          (html.match(/class="toeic-doc-card"/g) ?? []).length,
          expectedDocuments,
          `${testDefinition.id} ${group.id} document boundaries`
        );
        assert.ok(
          !html.includes('toeic-doc-columns'),
          `${testDefinition.id} ${group.id} should not render PDF extraction columns`
        );
        groupsAudited++;
      }
    }
  }
  assert.equal(groupsAudited, 225);
});

test('restores source paragraphs, headings, agenda items, and the Kooper multi-document layout', () => {
  const renderGroup = (testId: string, groupId: string) => {
    const passage = getToeicTestById(testId)?.parts.find(part => part.partNumber === 7)?.groups
      .find(group => group.id === groupId)?.passageText;
    assert.ok(passage, `${testId} ${groupId} exists`);
    return renderToStaticMarkup(
      React.createElement(ToeicPassageRenderer, { passageText: passage, part: 7 })
    );
  };

  const martino = renderGroup('ets-2024-test-04', 'ets24-t4-p7-g7');
  assert.ok(!martino.includes('<h4 class="toeic-doc-heading">Martino Technical has been providing'));
  assert.equal((martino.match(/class="toeic-doc-paragraph"/g) ?? []).length, 4);
  assert.ok(martino.includes('more than 30 years.'));

  const sumner = renderGroup('ets-2024-test-07', 'ets24-t7-p7-g6');
  assert.equal((sumner.match(/class="toeic-doc-paragraph"/g) ?? []).length, 4);
  assert.ok(sumner.includes('For photos of our workshop'));
  assert.ok(!sumner.includes('ntormation'));
  assert.ok(!sumner.includes('"or photos'));

  const twinLakes = renderGroup('ets-2024-test-08', 'ets24-t8-p7-g5');
  assert.equal((twinLakes.match(/class="toeic-doc-ordered-list"/g) ?? []).length, 1);
  assert.equal((twinLakes.match(/<li>/g) ?? []).length, 7);

  const koopers = renderGroup('ets-2024-test-07', 'ets24-t7-p7-g14');
  assert.equal((koopers.match(/class="toeic-doc-card"/g) ?? []).length, 3);
  assert.ok(koopers.includes('<table class="toeic-doc-table">'));
  assert.ok(koopers.includes('<h4 class="toeic-doc-heading">Optical Centers Reviews</h4>'));
  assert.equal((koopers.match(/class="toeic-doc-paragraph"/g) ?? []).length, 8);
});

test('joins wrapped bullet lines and preserves email greetings, paragraphs, and signatures', () => {
  const renderGroup = (testId: string, groupId: string) => {
    const passage = getToeicTestById(testId)?.parts.find(part => part.partNumber === 7)?.groups
      .find(group => group.id === groupId)?.passageText;
    assert.ok(passage, `${testId} ${groupId} exists`);
    return renderToStaticMarkup(
      React.createElement(ToeicPassageRenderer, { passageText: passage, part: 7 })
    );
  };

  const sunnyHotel = renderGroup('ets-2024-test-07', 'ets24-t7-p7-g11');
  assert.equal((sunnyHotel.match(/class="toeic-doc-card"/g) ?? []).length, 2);
  assert.equal((sunnyHotel.match(/class="toeic-doc-list"/g) ?? []).length, 1);
  assert.equal((sunnyHotel.match(/<li>/g) ?? []).length, 9);
  assert.ok(sunnyHotel.includes('Guests may purchase snacks and other beverages'));
  assert.ok(sunnyHotel.includes('Children must always be supervised by an adult.'));

  const redStarling = renderGroup('ets-2024-test-07', 'ets24-t7-p7-g12');
  assert.equal((redStarling.match(/class="toeic-doc-card"/g) ?? []).length, 2);
  assert.equal((redStarling.match(/<li>/g) ?? []).length, 4);
  assert.ok(redStarling.includes('we work with you to create a layout'));
  assert.ok(redStarling.includes('suggest new framing, new lighting'));
  assert.ok(redStarling.includes('Our work is always tailored'));

  const globalTech = renderGroup('ets-2024-test-06', 'ets24-t6-p7-g2');
  assert.equal((globalTech.match(/class="toeic-doc-paragraph"/g) ?? []).length, 7);
  assert.ok(globalTech.includes('Dear Ms. Duberville,'));
  assert.ok(globalTech.includes('Sincerely,'));
  assert.ok(globalTech.includes('Gordon Mackey'));

  const palore = renderGroup('ets-2024-test-06', 'ets24-t6-p7-g6');
  assert.equal((palore.match(/class="toeic-doc-paragraph"/g) ?? []).length, 7);
  assert.ok(palore.includes('tomorrow morning. Based on your company'));
  assert.ok(!palore.includes('tomorrow she will sign off'));
  assert.ok(palore.includes('Regards,'));

  const frontStreet = renderGroup('ets-2024-test-06', 'ets24-t6-p7-g8');
  assert.ok(frontStreet.includes('Dear Ms. Lee:'));
  assert.ok(frontStreet.includes('Sincerely,'));
  assert.ok(frontStreet.includes('Robert Wang, Branch Manager'));
  assert.ok((frontStreet.match(/class="toeic-doc-paragraph"/g) ?? []).length >= 5);
});

'use client';

import React from 'react';

interface ToeicSentenceWithBlankProps {
  text: string;
  className?: string;
}

/**
 * Renders a Part 5 sentence (or any sentence with `_____` blanks)
 * with a clean, visual inline blank slot.
 */
export function ToeicSentenceWithBlank({ text, className }: ToeicSentenceWithBlankProps) {
  const parts = text.split(/(_{3,})/g);
  return (
    <span className={className}>
      {parts.map((part, idx) =>
        /^_{3,}$/.test(part) ? (
          <span key={idx} className="toeic-inline-blank" aria-label="chỗ trống" />
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </span>
  );
}

interface ToeicPassageRendererProps {
  passageText: string;
  part: 6 | 7;
  activeQuestionNumber?: number;
}

type DocBlock =
  | { type: 'urlBar'; url: string; navItems?: string[] }
  | { type: 'metaHeaders'; rows: { label: string; value: string }[] }
  | { type: 'fields'; rows: { label: string; value: string }[] }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'columns'; rows: string[][] }
  | { type: 'chat'; messages: { sender: string; time: string; body: string[] }[] }
  | { type: 'list'; items: string[] }
  | { type: 'orderedList'; items: string[] }
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; lines: string[] };

const HEADER_LINE_RE = /^(To|From|Cc|Bcc|Date|Sent|Subject|Re|Attachment|Attachments)\s*:\s*(?:\|\s*)?(.+)$/i;
const CHAT_SENDER_RE = /^([A-ZÀ-Ý][^(\[\n]{1,42}?)\s*[\(\[](\d{1,2}:\d{2}(?:\s*[AP]\.?M\.?)?)[\)\]]\s*(?::\s*)?(.*)$/i;
const URL_LINE_RE = /^(https?:\/\/\S+|www\.\S+)$/i;
const BULLET_LINE_RE = /^(?:•|\*|-)\s+(.+)$/;
const ORDERED_LIST_LINE_RE = /^(\d+)[.)]\s+(.+)$/;
const TABLE_SEP_RE = /^\|?(?:\s*:?-{2,}:?\s*\|)+\s*:?-{2,}:?\s*\|?$/;

function splitPipeCells(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').map(c => c.trim());
}

export function joinWrappedPassageLines(lines: readonly string[]): string {
  return lines
    .map(line => line.trim())
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ');
}

function isPipeLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|')) return false;
  if (HEADER_LINE_RE.test(trimmed)) return false;
  return true;
}

function isFieldLabel(text: string): boolean {
  const label = text.trim();
  return /^(?:name|order|order number|date|date of order|purchase date|purchase order|confirmation code|tour start|quantity|total|subtotal|tax|grand total|payment|payment method|pickup date and time|delivery date and time|pickup location|drop-off date and time|drop-off location|delivery location|vehicle description|reservation number|desired position|available start date|preferred location|preferred status|employer|position|duration|telephone|address|mailing address|e-?mail(?: address)?|phone(?: number)?|contact|company(?: name)?|participant number|number of participants|location and date of event|what events are you interested in\? choose your top three\.|additional information|customi[sz]ation instructions|store hours|website)\s*:?$/i.test(label) ||
    /^(?:is this your first account with Cortica Bank\?|existing account number \(if applicable\)|new account type|initial deposit amount \(minimum \$500\)|would you like to sign up for electronic communications\?)$/i.test(label);
}

function isFieldRows(rows: readonly string[][]): boolean {
  return rows.length > 0 && rows.every(row => row.length === 2 && isFieldLabel(row[0]) && row[1].length > 0);
}

/**
 * Pipe characters appear in the bank both for actual schedules/forms and for
 * two-column article text extracted from PDFs. Only promote a run to a table
 * when its rows look like short, consistent data cells rather than sentences.
 */
export function isLikelyPipeTable(lines: readonly string[]): boolean {
  if (lines.length < 2) return false;
  if (lines.some(line => HEADER_LINE_RE.test(line.trim()))) return false;
  const rows = lines.map(splitPipeCells);
  const columnCount = rows[0]?.length ?? 0;
  if (columnCount < 2 || rows.some(row => row.length !== columnCount)) return false;

  const headerCells = rows[0];
  if (/^contact$/i.test(headerCells[0]?.trim() ?? '')) return false;
  if (headerCells.some(cell =>
    cell.split(/\s+/).length > 8 || /[.!?]["')\]]?$/.test(cell)
  )) return false;

  const bodyRows = rows.slice(1);
  const cells = bodyRows.flat();
  if (cells.length === 0) return false;
  const averageCellWords = cells.reduce((total, cell) => total + cell.split(/\s+/).length, 0) / cells.length;
  const shortCells = cells.filter(cell => cell.split(/\s+/).length <= 8 && cell.length <= 72);
  const sentenceCells = cells.filter(cell =>
    (cell.split(/\s+/).length > 3 && /[.!?]["')\]]?$/.test(cell)) ||
    (cell.split(/\s+/).length > 3 && /[,;?!]/.test(cell))
  );
  const hasTabularHeading = /\b(time|date|city|item|price|quantity|total|description|venue|fee|type|location|manager|metric|result|opening|number|rate|amount|category|schedule|ticket|departure|arrival|flight|hotel|room|film|shooting|person|flavour|flavor|taste|texture|sweetness|colour|color|percent|percentage|store|duration|route|otp|page|book|author|vendor|ship to|educational institution|degree earned|education|professional)\b/i
    .test(headerCells.join(' '));
  const looksLikePairedProse = columnCount === 2 && !hasTabularHeading &&
    headerCells.every(cell => cell.split(/\s+/).length > 4);
  const dataValueCells = cells.filter(cell =>
    /(?:[$£€¥]\s?\d|\d(?::\d{2})\s*(?:A\.?M\.?|P\.?M\.?)?|\b\d{1,2}\s+[A-Z][a-z]{2,8}\b|\b\d{1,2}\/\d{1,2}\b|\b\d+(?:\.\d+)?%?\b)/i.test(cell)
  );
  const hasStructuredValues = dataValueCells.length / cells.length >= 0.3;
  const conciseRows = averageCellWords <= 8 && shortCells.length / cells.length >= 0.7;
  const lowSentenceRatio = sentenceCells.length / cells.length < 0.3;
  if (hasTabularHeading && hasStructuredValues) return true;
  return !looksLikePairedProse && lowSentenceRatio && (
    (hasTabularHeading && averageCellWords <= 9) ||
    (hasStructuredValues && conciseRows) ||
    (bodyRows.length >= 3 && averageCellWords <= 4)
  );
}

function hasLikelyPipeTable(rawLines: readonly string[]): boolean {
  let i = 0;
  while (i < rawLines.length) {
    if (!isPipeLine(rawLines[i])) {
      i++;
      continue;
    }
    const rows: string[] = [];
    while (i < rawLines.length) {
      if (isPipeLine(rawLines[i])) {
        rows.push(rawLines[i++]);
        continue;
      }
      break;
    }
    if (isLikelyPipeTable(rows)) return true;
  }
  return false;
}

function detectDocBadge(rawDoc: string, part: 6 | 7): string {
  const head = rawDoc.slice(0, 350);
  const firstLine = rawDoc.trim().split('\n')[0]?.trim() || '';
  if (/^(?:#{1,6}\s*)?(?:MEMORANDUM|MEMO)\b/i.test(firstLine)) return 'Memo nội bộ';
  if (/^(?:\*E-?mail\*|#{1,6}\s*E-?Mail Message|E-Mail Message|Email|To:|From:|Subject:)/i.test(firstLine) && /(?:From:|To:|Subject:)/i.test(head)) {
    return 'Email';
  }
  if (URL_LINE_RE.test(rawDoc.trim().split('\n')[0]?.trim() || '')) return 'Trang web';
  if (CHAT_SENDER_RE.test(rawDoc.trim().split('\n')[0]?.trim() || '')) return 'Tin nhắn';
  if (/Dear\s+(?:Mr\.|Ms\.|Mrs\.|Dr\.|Sir|Madam|Colleagues|All|Team|Customer|Valued|Whom)/im.test(head)) {
    return 'Thư / Thông báo';
  }
  if (hasLikelyPipeTable(rawDoc.split(/\r?\n/)) && !/(?:From|To|Subject):/i.test(head)) {
    return 'Bảng biểu / Lịch trình';
  }
  if (/^[A-Z]+\s*\([A-Z][a-z]+\s+\d{1,2}\)\s*[—–-]/m.test(head)) return 'Bài báo';
  return part === 6 ? 'Đoạn văn điền từ' : 'Bài đọc';
}

function parseDocumentBlocks(rawDoc: string): DocBlock[] {
  const rawLines = rawDoc.replace(/\r\n/g, '\n').split('\n');
  const blocks: DocBlock[] = [];
  let i = 0;

  while (i < rawLines.length) {
    const line = rawLines[i].trim();
    if (!line) {
      i++;
      continue;
    }

    // Explicit source headings preserve Web page sections and form titles.
    const markdownHeading = line.match(/^#{1,6}\s+(.+)$/);
    if (markdownHeading) {
      blocks.push({ type: 'heading', text: markdownHeading[1].trim() });
      i++;
      continue;
    }

    // 1. URL + optional nav bar
    if (URL_LINE_RE.test(line)) {
      const url = line;
      let navItems: string[] | undefined;
      const next = rawLines[i + 1]?.trim() || '';
      if (next && next.includes('|') && next.split('|').length <= 8 && next.length < 110) {
        navItems = splitPipeCells(next).filter(Boolean);
        i += 2;
      } else {
        i += 1;
      }
      blocks.push({ type: 'urlBar', url, navItems });
      continue;
    }

    // 2. Email / Memo headers (2+ consecutive header lines, or 1+ after "E-Mail Message" / "MEMORANDUM")
    if (HEADER_LINE_RE.test(line)) {
      const rows: { label: string; value: string }[] = [];
      let j = i;
      while (j < rawLines.length) {
        const cur = rawLines[j].trim();
        const m = cur.match(HEADER_LINE_RE);
        if (!m) break;
        rows.push({ label: m[1], value: m[2].trim() });
        j++;
      }
      if (rows.length >= 2) {
        blocks.push({ type: 'metaHeaders', rows });
        i = j;
        continue;
      }
    }

    // 3. Chat / Text message thread
    if (CHAT_SENDER_RE.test(line)) {
      const messages: { sender: string; time: string; body: string[] }[] = [];
      let j = i;
      while (j < rawLines.length) {
        const cur = rawLines[j].trim();
        if (!cur) {
          j++;
          continue;
        }
        const m = cur.match(CHAT_SENDER_RE);
        if (m) {
          const initialBody = m[3]?.trim() ? [m[3].trim()] : [];
          messages.push({ sender: m[1].trim(), time: m[2].trim(), body: initialBody });
          j++;
        } else if (messages.length > 0 && !HEADER_LINE_RE.test(cur) && !isPipeLine(cur)) {
          messages[messages.length - 1].body.push(cur);
          j++;
        } else {
          break;
        }
      }
      if (messages.length >= 2) {
        blocks.push({ type: 'chat', messages });
        i = j;
        continue;
      }
    }

    // 4. Pipe-delimited rows: keep true data tables, but render prose columns
    // without table borders, bold headers, or cell backgrounds.
    if (isPipeLine(line)) {
      const pipeLines: string[] = [];
      let j = i;
      while (j < rawLines.length) {
        if (isPipeLine(rawLines[j])) {
          pipeLines.push(rawLines[j].trim());
          j++;
          continue;
        }
        break;
      }
      const parsedRows = pipeLines
        .filter(l => !TABLE_SEP_RE.test(l))
        .map(splitPipeCells)
        .filter(cells => cells.length >= 2);

      if (isFieldRows(parsedRows)) {
        blocks.push({
          type: 'fields',
          rows: parsedRows.map(([label, value]) => ({ label: label.replace(/:$/, ''), value }))
        });
      } else if (isLikelyPipeTable(pipeLines)) {
        const [headers, ...rows] = parsedRows;
        blocks.push({ type: 'table', headers, rows });
      } else {
        blocks.push({ type: 'columns', rows: parsedRows });
      }
      i = j;
      continue;
    }

    // 5. Bullet list
    if (BULLET_LINE_RE.test(line)) {
      const items: string[] = [];
      let j = i;
      while (j < rawLines.length) {
        const cur = rawLines[j].trim();
        const m = cur.match(BULLET_LINE_RE);
        if (m) {
          items.push(m[1].trim());
          j++;
          continue;
        }
        if (!cur && items.length > 0) {
          let next = j;
          while (next < rawLines.length && !rawLines[next].trim()) next++;
          if (next < rawLines.length && BULLET_LINE_RE.test(rawLines[next].trim())) {
            j = next;
            continue;
          }
          break;
        }
        if (
          !cur || URL_LINE_RE.test(cur) || HEADER_LINE_RE.test(cur) ||
          CHAT_SENDER_RE.test(cur) || ORDERED_LIST_LINE_RE.test(cur) || isPipeLine(cur)
        ) break;

        // Printed lists often wrap an item onto the next source line without
        // repeating its bullet. Keep that text with the item until the next
        // explicit bullet or document boundary.
        items[items.length - 1] += ` ${cur}`;
        j++;
      }
      blocks.push({ type: 'list', items });
      i = j;
      continue;
    }

    // Preserve numbered recommendations and steps as an ordered list.
    if (ORDERED_LIST_LINE_RE.test(line)) {
      const items: string[] = [];
      let j = i;
      while (j < rawLines.length) {
        const cur = rawLines[j].trim();
        const numbered = cur.match(ORDERED_LIST_LINE_RE);
        if (numbered) {
          items.push(numbered[2].trim());
          j++;
          continue;
        }
        if (!cur && items.length > 0) {
          let next = j;
          while (next < rawLines.length && !rawLines[next].trim()) next++;
          if (next < rawLines.length && ORDERED_LIST_LINE_RE.test(rawLines[next].trim())) {
            j = next;
            continue;
          }
          break;
        }
        if (
          !cur || URL_LINE_RE.test(cur) || HEADER_LINE_RE.test(cur) ||
          CHAT_SENDER_RE.test(cur) || BULLET_LINE_RE.test(cur) || isPipeLine(cur)
        ) break;
        items[items.length - 1] += ` ${cur}`;
        j++;
      }
      blocks.push({ type: 'orderedList', items });
      i = j;
      continue;
    }

    // 6. Heading (short standalone title line near top or uppercase label like MEMORANDUM / E-Mail Message)
    const nextTrimmed = rawLines[i + 1]?.trim() ?? '';
    const isDocumentLabel = /^(?:MEMORANDUM|MEMO|E-?MAIL MESSAGE|NOTICE|ADVERTISEMENT|COMMENTS OR SPECIAL INSTRUCTIONS|TRAVEL EXPENSE POLICY)$/i.test(line);
    const titleWords = line.split(/\s+/).filter(Boolean);
    const titleCaseRatio = titleWords.filter(word => /^[A-Z]/.test(word)).length / Math.max(titleWords.length, 1);
    const isShortTitle =
      line.length <= 50 &&
      !/[.?!,;]$/.test(line) &&
      !/\[\d{3}\]/.test(line) &&
      !/_{3,}/.test(line) &&
      (isDocumentLabel || (titleCaseRatio >= 0.75 && (nextTrimmed === '' || blocks.length === 0)));

    const previousBlock = blocks.at(-1)?.type;
    const followsPageAddress = previousBlock === 'urlBar';
    const followsTitle = previousBlock === 'heading';
    if (isShortTitle && (blocks.length === 0 || followsPageAddress || followsTitle || isDocumentLabel)) {
      blocks.push({ type: 'heading', text: line });
      i++;
      continue;
    }

    // 7. Paragraph / contiguous non-empty lines until blank line or special block
    const paraLines: string[] = [];
    let j = i;
    while (j < rawLines.length) {
      const cur = rawLines[j].trim();
      if (!cur) break;
      if (
        j > i &&
        (URL_LINE_RE.test(cur) ||
          HEADER_LINE_RE.test(cur) ||
          CHAT_SENDER_RE.test(cur) ||
          BULLET_LINE_RE.test(cur) ||
          ORDERED_LIST_LINE_RE.test(cur) ||
          isPipeLine(cur))
      ) {
        break;
      }
      paraLines.push(cur);
      j++;
    }
    blocks.push({ type: 'paragraph', lines: paraLines });
    i = j;
  }

  return blocks;
}

function renderInlineWithBlanks(text: string, activeQuestionNumber?: number) {
  const tokenRe = /(\[\d{3}\]\s*_{2,}|_{2,}\s*\[\d{3}\]|\[\d{3}\]|_{4,})/g;
  const parts = text.split(tokenRe);

  return parts.map((segment, idx) => {
    const numMatch = segment.match(/\[(\d{3})\]/);
    if (numMatch) {
      const qNum = Number(numMatch[1]);
      const isActive = activeQuestionNumber === qNum;
      return (
        <span
          key={idx}
          className={`toeic-passage-blank ${isActive ? 'active' : ''}`}
          aria-label={`Chỗ trống câu ${qNum}`}
        >
          <span className="toeic-passage-blank-num">{qNum}</span>
          <span className="toeic-passage-blank-line" />
        </span>
      );
    }
    if (/^_{4,}$/.test(segment)) {
      return <span key={idx} className="toeic-inline-blank" aria-label="chỗ trống" />;
    }
    return <React.Fragment key={idx}>{segment}</React.Fragment>;
  });
}

export function ToeicPassageRenderer({
  passageText,
  part,
  activeQuestionNumber
}: ToeicPassageRendererProps) {
  const documents = passageText
    .replace(/\r\n/g, '\n')
    .split(/\n\s*(?:---+|={3,})\s*\n/)
    .map(d => d.trim())
    .filter(Boolean);

  const isMultiDoc = documents.length > 1;

  return (
    <div className="toeic-docs-stack">
      {documents.map((docText, docIdx) => {
        const blocks = parseDocumentBlocks(docText);
        const docBadge = detectDocBadge(docText, part);

        return (
          <article key={docIdx} className="toeic-doc-card">
            {(isMultiDoc || docBadge) && (
              <div className="toeic-doc-card-bar">
                {isMultiDoc && (
                  <span className="toeic-doc-index">Tài liệu {docIdx + 1}</span>
                )}
                <span className="toeic-doc-type-badge">{docBadge}</span>
              </div>
            )}

            <div className="toeic-doc-body">
              {blocks.map((block, bIdx) => {
                if (block.type === 'urlBar') {
                  return (
                    <div key={bIdx} className="toeic-doc-browser">
                      <div className="toeic-doc-url">{block.url}</div>
                      {block.navItems && block.navItems.length > 0 && (
                        <div className="toeic-doc-nav">
                          {block.navItems.map((item, nIdx) => (
                            <span key={nIdx} className="toeic-doc-nav-pill">
                              {item}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                if (block.type === 'metaHeaders') {
                  return (
                    <div key={bIdx} className="toeic-doc-email-meta">
                      {block.rows.map((row, rIdx) => (
                        <div key={rIdx} className="toeic-doc-email-row">
                          <span className="toeic-doc-email-label">{row.label}:</span>
                          <span className="toeic-doc-email-value">{row.value}</span>
                        </div>
                      ))}
                    </div>
                  );
                }

                if (block.type === 'fields') {
                  return (
                    <dl key={bIdx} className="toeic-doc-fields">
                      {block.rows.map((row, rIdx) => (
                        <div key={rIdx} className="toeic-doc-field-row">
                          <dt>{row.label}</dt>
                          <dd>{renderInlineWithBlanks(row.value, activeQuestionNumber)}</dd>
                        </div>
                      ))}
                    </dl>
                  );
                }

                if (block.type === 'table') {
                  return (
                    <div key={bIdx} className="toeic-doc-table-wrap">
                      <table className="toeic-doc-table">
                        <thead>
                          <tr>
                            {block.headers.map((h, hIdx) => (
                              <th key={hIdx}>{renderInlineWithBlanks(h, activeQuestionNumber)}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {block.rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {block.headers.map((_, cIdx) => (
                                <td key={cIdx} data-label={block.headers[cIdx]}>
                                  {renderInlineWithBlanks(row[cIdx] ?? '', activeQuestionNumber)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                }

                if (block.type === 'columns') {
                  const columnCount = Math.max(...block.rows.map(row => row.length));
                  const columns = Array.from({ length: columnCount }, (_, columnIndex) =>
                    joinWrappedPassageLines(
                      block.rows.map(row => row[columnIndex] ?? '').filter(Boolean)
                    )
                  );
                  return (
                    <div key={bIdx} className="toeic-doc-columns">
                      {columns.map((column, cIdx) => (
                        <p key={cIdx} className="toeic-doc-columns-column">
                          {renderInlineWithBlanks(column, activeQuestionNumber)}
                        </p>
                      ))}
                    </div>
                  );
                }

                if (block.type === 'chat') {
                  return (
                    <div key={bIdx} className="toeic-doc-chat">
                      {block.messages.map((msg, mIdx) => (
                        <div key={mIdx} className="toeic-doc-chat-item">
                          <div className="toeic-doc-chat-head">
                            <span className="toeic-doc-chat-sender">{msg.sender}</span>
                            <span className="toeic-doc-chat-time">{msg.time}</span>
                          </div>
                          <div className="toeic-doc-chat-bubble">
                            {msg.body.map((bLine, lIdx) => (
                              <p key={lIdx} className="toeic-doc-chat-line">
                                {renderInlineWithBlanks(bLine, activeQuestionNumber)}
                              </p>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                }

                if (block.type === 'list') {
                  return (
                    <ul key={bIdx} className="toeic-doc-list">
                      {block.items.map((item, lIdx) => (
                        <li key={lIdx}>{renderInlineWithBlanks(item, activeQuestionNumber)}</li>
                      ))}
                    </ul>
                  );
                }

                if (block.type === 'orderedList') {
                  return (
                    <ol key={bIdx} className="toeic-doc-ordered-list">
                      {block.items.map((item, lIdx) => (
                        <li key={lIdx}>{renderInlineWithBlanks(item, activeQuestionNumber)}</li>
                      ))}
                    </ol>
                  );
                }

                if (block.type === 'heading') {
                  return (
                    <h4 key={bIdx} className="toeic-doc-heading">
                      {renderInlineWithBlanks(block.text, activeQuestionNumber)}
                    </h4>
                  );
                }

                // Source passages often contain PDF line wraps rather than paragraph breaks.
                return (
                  <div key={bIdx} className="toeic-doc-paragraph">
                    <p className="toeic-doc-line">
                      {renderInlineWithBlanks(joinWrappedPassageLines(block.lines), activeQuestionNumber)}
                    </p>
                  </div>
                );
              })}
            </div>
          </article>
        );
      })}
    </div>
  );
}

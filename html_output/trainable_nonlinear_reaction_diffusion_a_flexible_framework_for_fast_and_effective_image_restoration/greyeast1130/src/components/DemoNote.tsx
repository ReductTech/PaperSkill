import React from 'react';

export function DemoNote({ kind, text }: { kind: 'intro' | 'conclusion'; text: string }) {
  return (
    <div className={`demo-note demo-note-${kind}`}>
      <strong>{kind === 'intro' ? '演示说明' : '演示结论'}</strong>
      {kind === 'intro' ? <p dangerouslySetInnerHTML={{ __html: text }} /> : <p>{text}</p>}
    </div>
  );
}

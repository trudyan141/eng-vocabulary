let scope='guest';
let stopped=false;
export function currentScope(){return scope}
export function setScopeForInitialization(value:string){if(value!=='guest'&&!/^user:[0-9a-f-]{36}$/.test(value))throw Error('Tài khoản local không hợp lệ.');scope=value;stopped=false}
export function assertScopeWritable(expected=scope){if(stopped||scope!==expected)throw Error('Tài khoản đã đổi. Tải lại trang trước khi lưu.');}
export function freezeScope(){stopped=true; if(typeof window!=='undefined')window.dispatchEvent(new Event('learning-stop-audio'))}
export const SCOPE_KEY='coach-learner-scope';

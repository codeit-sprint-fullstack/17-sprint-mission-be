//상태 코드와 메시지를 담는 에러
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

//label: "상품", "게시글", "댓글"
export class NotFoundError extends HttpError {
  constructor(label) {
    super(404, `${label}을 찾을 수 없습니다.`);
  }
}

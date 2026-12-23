export interface HttpReply {
  status(code: number): unknown
  type(contentType: string): unknown
}

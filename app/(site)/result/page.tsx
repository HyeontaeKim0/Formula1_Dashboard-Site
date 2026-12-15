import { redirect } from "next/navigation";

// 결과 화면은 홈(/)으로 옮겼다. 예전 주소가 깨지지 않게 넘겨준다.
export default function ResultPageComponent() {
  redirect("/");
}

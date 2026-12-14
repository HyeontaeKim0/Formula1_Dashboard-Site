export default function BoardDetailClient({ post }: { post: any }) {
  return (
    <div className="flex flex-col gap-2 mt-4">
      <h1 className="text-3xl font-bold">{post.title}</h1>

      <p className="text-gray-500">
        <span className="font-bold">작성자:</span> {post.profiles.nickname}
      </p>
      <p className="text-gray-500">
        <span className="font-bold">작성일:</span>{" "}
        {new Date(post.created_at)
          .toLocaleString("ko-KR", {
            timeZone: "Asia/Seoul",
          })
          .replace(" ", "T")}
      </p>
      <div className="mt-4 border border-gray-200 rounded-md p-4">
        <p className="text-gray-500 whitespace-pre-wrap">{post.content}</p>
      </div>
    </div>
  );
}

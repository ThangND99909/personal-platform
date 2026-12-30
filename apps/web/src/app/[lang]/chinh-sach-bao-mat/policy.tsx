import type { Lang } from "@/i18n/config";

type Policy = { intro: string; sections: { title: string; body: React.ReactNode }[] };

const OPENAI_POLICY = "https://developers.openai.com/api/docs/guides/your-data";

/**
 * Describes what the code really does, in both languages. Update both, and the date, when that
 * changes.
 */
export const getPolicy = (lang: Lang, brandName: string) =>
  lang === "vi" ? vietnamese(brandName) : english(brandName);

const vietnamese = (brandName: string): Policy => ({
  intro: `Trang này nói rõ ${brandName} nhận thông tin gì từ bạn trên website, dùng để làm gì và giữ ở đâu. Cập nhật ngày 30/12/2026.`,
  sections: [
    {
      title: "Khi bạn gửi yêu cầu liên hệ",
      body: (
        <>
          <p>
            Website nhận tên, số điện thoại, dịch vụ bạn chọn, phần chi tiết và lời nhắn bạn tự điền,
            trang bạn đang xem và thời điểm bạn đồng ý.
          </p>
          <p>
            Thông tin này chỉ dùng để liên hệ lại, tư vấn, báo giá và làm dịch vụ cho bạn. Nó được
            lưu trên máy chủ của website, chỉ người phụ trách của {brandName} xem được, và có thể
            được chuyển tới hộp thư email hoặc ứng dụng Telegram của người phụ trách để trả lời
            nhanh. {brandName} không bán và không chia sẻ cho bên khác để quảng cáo.
          </p>
        </>
      ),
    },
    {
      title: "Khi bạn hỏi trong khung chat",
      body: (
        <>
          <p>
            Câu trả lời do AI của công ty OpenAI (Hoa Kỳ) viết. Để trả lời, website gửi các tin nhắn
            trong cuộc trò chuyện cho OpenAI. Website tự ẩn những chỗ nhận ra là số điện thoại hoặc
            email trước khi gửi, nhưng có thể sót, nên bạn đừng viết thông tin riêng vào câu hỏi.
          </p>
          <p>
            Website không lưu nội dung trò chuyện và yêu cầu OpenAI không giữ lại cuộc trò chuyện.
            OpenAI vẫn có thể lưu nhật ký tối đa 30 ngày để phát hiện việc lạm dụng, hoặc lâu hơn nếu
            pháp luật yêu cầu, và cho biết không dùng dữ liệu này để huấn luyện AI, xem{" "}
            <a href={OPENAI_POLICY} className="underline">
              cách OpenAI giữ dữ liệu
            </a>
            . Khi bạn bấm &quot;Để lại số điện thoại&quot; trong khung chat, thông tin đi thẳng tới{" "}
            {brandName}, không qua AI.
          </p>
        </>
      ),
    },
    {
      title: "Cookie và địa chỉ mạng",
      body: (
        <p>
          Website không dùng cookie quảng cáo hay công cụ theo dõi. Địa chỉ IP chỉ được giữ tạm trong
          bộ nhớ để chặn việc gửi quá nhiều lần.
        </p>
      ),
    },
    {
      title: "Ảnh và nhận xét của khách",
      body: (
        <p>
          Ảnh và nhận xét chỉ được đăng khi người trong ảnh hoặc người viết đã đồng ý. Bạn đổi ý lúc
          nào thì báo lúc đó, ảnh hoặc nhận xét sẽ được gỡ khỏi website.
        </p>
      ),
    },
    {
      title: "Quyền của bạn",
      body: (
        <p>
          Bạn có thể yêu cầu xem, sửa hoặc xóa thông tin của mình, hoặc rút lại sự đồng ý, bằng cách
          liên hệ với {brandName}.
        </p>
      ),
    },
  ],
});

const english = (brandName: string): Policy => ({
  intro: `This page explains what ${brandName} receives from you on this website, what it is used for and where it is kept. Updated on 30 December 2026.`,
  sections: [
    {
      title: "When you send a contact request",
      body: (
        <>
          <p>
            The website receives your name, phone number, the service you choose, the details and
            message you fill in, the page you are on and the moment you gave your consent.
          </p>
          <p>
            These details are only used to contact you, advise you, send you a quote and provide the
            service. They are stored on the server of this website, only the person in charge of{" "}
            {brandName} can see them, and they may be forwarded to that person&apos;s email inbox or
            Telegram app for a quick reply. {brandName} does not sell them or share them for
            advertising.
          </p>
        </>
      ),
    },
    {
      title: "When you ask a question in the chat",
      body: (
        <>
          <p>
            Answers are written by AI from OpenAI, a company in the United States. To answer, the
            website sends the messages of the conversation to OpenAI. It first hides anything it
            recognises as a phone number or an email address, but it can miss some, so please do not
            write private details in a question.
          </p>
          <p>
            The website does not store conversations and asks OpenAI not to keep them. OpenAI may
            still keep logs for up to 30 days to detect abuse, or longer if the law requires it, and
            states that it does not train its AI on this data, see{" "}
            <a href={OPENAI_POLICY} className="underline">
              how OpenAI handles data
            </a>
            . When you press &quot;Leave your number&quot; in the chat, your details go straight to{" "}
            {brandName} and not through the AI.
          </p>
        </>
      ),
    },
    {
      title: "Cookies and network address",
      body: (
        <p>
          This website uses no advertising cookies and no tracking tools. Your IP address is only
          held in memory for a short time, to stop requests that are sent too often.
        </p>
      ),
    },
    {
      title: "Photos and reviews of clients",
      body: (
        <p>
          Photos and reviews are only published with the consent of the people in the photo or the
          writer. If you change your mind at any time, tell me and they will be removed from the
          website.
        </p>
      ),
    },
    {
      title: "Your rights",
      body: (
        <p>
          You can ask to see, correct or delete your details, or withdraw your consent, by contacting{" "}
          {brandName}.
        </p>
      ),
    },
  ],
});

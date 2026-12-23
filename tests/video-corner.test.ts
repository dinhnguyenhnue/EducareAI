import test from "node:test";
import assert from "node:assert/strict";
import {
  canAcceptAnswer,
  canPostVideo,
  canViewVideo,
  coverUrl,
  embedAt,
  formatTimestamp,
  initialStatus,
  mergeLearningVideos,
  parseTimestamp,
  parseVideoUrl,
  toVideoRole,
} from "../src/lib/video-corner";

const ID = "NEHcYlqoL1E";

test("Góc video: mọi dạng link YouTube quy về cùng một địa chỉ", () => {
  for (const link of [
    `https://www.youtube.com/watch?v=${ID}&t=30s&list=PL1`,
    `https://youtu.be/${ID}?si=abc`,
    `youtube.com/shorts/${ID}`,
    `http://m.youtube.com/watch?v=${ID}`,
    `https://www.youtube.com/live/${ID}`,
    `https://www.youtube-nocookie.com/embed/${ID}`,
  ]) {
    assert.deepEqual(parseVideoUrl(link), {
      provider: "YOUTUBE",
      externalId: ID,
      url: `https://www.youtube.com/watch?v=${ID}`,
      embedUrl: `https://www.youtube-nocookie.com/embed/${ID}`,
    });
  }
});

test("Góc video: nhận Drive, Vimeo và link khác", () => {
  const drive = "1AbCdEfGhIjKlMnOpQrStUvWxYz012345";
  assert.equal(
    parseVideoUrl(`https://drive.google.com/file/d/${drive}/view?usp=sharing`)?.embedUrl,
    `https://drive.google.com/file/d/${drive}/preview`
  );
  assert.equal(parseVideoUrl(`https://drive.google.com/open?id=${drive}`)?.provider, "DRIVE");
  assert.equal(parseVideoUrl("https://vimeo.com/76979871")?.embedUrl, "https://player.vimeo.com/video/76979871");
  assert.equal(parseVideoUrl("https://vimeo.com/76979871/abcdef12")?.embedUrl, "https://player.vimeo.com/video/76979871?h=abcdef12");
  assert.deepEqual(parseVideoUrl("https://example.edu.vn/bai-1.html#x"), {
    provider: "LINK",
    externalId: null,
    url: "https://example.edu.vn/bai-1.html",
    embedUrl: null,
  });
});

test("Góc video: từ chối link nguy hiểm, link kênh và thư mục", () => {
  for (const bad of [
    "javascript:alert(1)",
    "data:text/html,<b>x</b>",
    "https://user:pass@example.com/",
    "https://www.youtube.com/@tinhoc_teacherN",
    "https://www.youtube.com/playlist?list=PL123",
    `https://www.youtube.com/watch?v=${ID}"onload=`,
    "https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz012345",
    "",
    "khong phai link",
    null,
    42,
  ]) {
    assert.equal(parseVideoUrl(bad), null, String(bad));
  }
  // Tên miền giả YouTube không được nhúng.
  assert.equal(parseVideoUrl(`https://youtube.com.evil.example/watch?v=${ID}`)?.embedUrl, null);
});

test("Góc video: học sinh chờ duyệt, phụ huynh không đăng, người khác không thấy video chờ duyệt", () => {
  assert.equal(initialStatus("STUDENT"), "PENDING");
  assert.equal(initialStatus("TEACHER"), "APPROVED");
  assert.equal(canPostVideo("PARENT"), false);
  assert.equal(toVideoRole("COMMUNITY_USER"), null);
  assert.equal(toVideoRole("SUPER_ADMIN"), "ADMIN");
  const pending = { status: "PENDING", authorId: "a" };
  assert.equal(canViewVideo("STUDENT", "a", pending), true);
  assert.equal(canViewVideo("STUDENT", "b", pending), false);
  assert.equal(canViewVideo("PARENT", "b", pending), false);
  assert.equal(canViewVideo("TEACHER", "b", pending), true);
  assert.equal(canAcceptAnswer("STUDENT", "b", "a"), false);
  assert.equal(canAcceptAnswer("STUDENT", "a", "a"), true);
});

test("Góc video: mốc thời gian", () => {
  assert.equal(parseTimestamp("2:15"), 135);
  assert.equal(parseTimestamp("1:02:03"), 3723);
  assert.equal(parseTimestamp("90"), 90);
  assert.equal(parseTimestamp(""), null);
  assert.equal(parseTimestamp("2:75"), undefined);
  assert.equal(parseTimestamp("abc"), undefined);
  assert.equal(formatTimestamp(135), "2:15");
  assert.equal(formatTimestamp(3723), "1:02:03");
  assert.equal(embedAt("YOUTUBE", "https://e/x", 135), "https://e/x?start=135&autoplay=1");
  assert.equal(embedAt("DRIVE", "https://e/x", 135), "https://e/x");
  assert.equal(embedAt("YOUTUBE", "https://e/x", 0), "https://e/x?autoplay=1");
  assert.equal(embedAt("VIMEO", "https://e/x?h=ab", 10), "https://e/x?h=ab&autoplay=1#t=10s");
});

test("Góc video: ảnh bìa theo nơi lưu video", () => {
  assert.equal(coverUrl("YOUTUBE", ID), `https://i.ytimg.com/vi/${ID}/hqdefault.jpg`);
  assert.match(coverUrl("DRIVE", "abc") ?? "", /^https:\/\/drive\.google\.com\/thumbnail\?id=abc&/);
  assert.equal(coverUrl("VIMEO", "123456"), null);
  assert.equal(coverUrl("LINK", null), null);
});

test("Góc video: học liệu gộp vào bài không bị trùng với kho", () => {
  const embedUrl = `https://www.youtube-nocookie.com/embed/${ID}`;
  const existing = [{ id: "k1", title: "Có sẵn", mode: "youtube" as const, src: embedUrl }];
  const merged = mergeLearningVideos(
    existing,
    [
      { id: "v1", title: "Trùng", url: "u", embedUrl, provider: "YOUTUBE" },
      { id: "v2", title: "Mới", url: "u2", embedUrl: "https://drive.google.com/file/d/x/preview", provider: "DRIVE" },
    ],
    "/hoc-sinh/goc-video"
  );
  assert.equal(merged.length, 2);
  assert.equal(merged[0].discussHref, "/hoc-sinh/goc-video?video=v1");
  assert.equal(merged[1].hint, "Google Drive");
  assert.equal("discussHref" in existing[0], false);
});

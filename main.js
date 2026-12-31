/* Paul Sunday, online English tutor. Small, dependency-free enhancements. */
const videoDialog = document.querySelector("#intro-dialog");
const videoFrame = videoDialog ? videoDialog.querySelector("[data-video-frame]") : null;
const videoOpeners = document.querySelectorAll("[data-video-open]");
const VIDEO_SRC = "https://www.youtube-nocookie.com/embed/vtfwz_QTJY8?autoplay=1&rel=0&modestbranding=1";

function clearVideo() {
  if (videoFrame) videoFrame.textContent = "";
}

function openVideo() {
  if (!videoDialog || !videoFrame || typeof videoDialog.showModal !== "function") return;
  if (!videoFrame.firstElementChild) {
    const iframe = document.createElement("iframe");
    iframe.src = VIDEO_SRC;
    iframe.title = "Paul Sunday's introduction video";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.allowFullscreen = true;
    videoFrame.appendChild(iframe);
  }
  videoDialog.showModal();
}

videoOpeners.forEach((button) => button.addEventListener("click", openVideo));

if (videoDialog) {
  videoDialog.querySelector("[data-video-close]")?.addEventListener("click", () => videoDialog.close());
  videoDialog.addEventListener("close", clearVideo);
  videoDialog.addEventListener("cancel", clearVideo);
  videoDialog.addEventListener("click", (event) => {
    if (event.target === videoDialog) videoDialog.close();
  });
}

/* The phrasebook is a lightweight Three.js scene. Its prebuilt bundle is fetched
   and created only when the section approaches the viewport, so the page still
   reads without it (and the vendor library is not part of the first load). */
const phrasebook = document.querySelector("[data-carousel]");
if (phrasebook) {
  const loadPhrasebook = () => {
    if (!("IntersectionObserver" in window)) {
      import("./phrase-carousel.bundle.js?v=20261229-seo").then(({ initPhrasebook }) => initPhrasebook(phrasebook)).catch(() => {});
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      import("./phrase-carousel.bundle.js?v=20261229-seo").then(({ initPhrasebook }) => initPhrasebook(phrasebook)).catch(() => {});
    }, { rootMargin: "250px 0px" });
    observer.observe(phrasebook);
  };
  loadPhrasebook();
}

/* The desktop nav marks the section at the reader's eye line. It uses the
   IntersectionObserver rootMargin as a reading line (about 42% down the
   viewport), so there is no scroll handler and no layout work while scrolling. */
const navItems = Array.from(document.querySelectorAll(".main-nav a[href^='#']"))
  .map((link) => ({ link, section: document.getElementById(link.hash.slice(1)) }))
  .filter((item) => item.section);

if (navItems.length && "IntersectionObserver" in window) {
  const readingLine = () => window.innerHeight * 0.42;
  let currentSection = "";

  const markCurrent = () => {
    const y = readingLine();
    const hit = navItems.find(({ section }) => {
      const box = section.getBoundingClientRect();
      return box.top <= y && box.bottom > y;
    });
    const nextId = hit ? hit.section.id : "";
    if (nextId === currentSection) return;
    currentSection = nextId;
    navItems.forEach(({ link, section }) => {
      if (section.id === nextId) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };

  const navObserver = new IntersectionObserver(markCurrent, {
    rootMargin: "-40% 0px -57% 0px",
    threshold: 0,
  });
  navItems.forEach(({ section }) => navObserver.observe(section));
}

const key: string = "7de4bcc973b44438908ae5dc76ee78ad";
const host = "msatracker.com";

const urlList: string[] = [
    `https://${host}/`,
    `https://${host}/about`,
    `https://${host}/privacy-policy`,
    `https://${host}/cookie-policy`,
    `https://${host}/contact`,
    `https://${host}/terms-and-conditions`,
];

const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
        host,
        key,
        keyLocation: `https://${host}/${key}.txt`,
        urlList,
    }),
});

console.log(res.status, await res.text());

export {};
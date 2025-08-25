export const formatTime = (timestamp: any) => {
  const date = new Date(timestamp);
  let hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours === 0 ? 12 : hours; // 0 giờ => 12 AM
  return `${hours.toString().padStart(2, "0")}:${minutes} ${ampm}`;
};
export const debounce = (func: () => void, delay: number) => {
  let timeout: NodeJS.Timeout | null = null;
  return () => {
    if (!timeout) {
      func();
      timeout = setTimeout(() => {
        timeout = null;
      }, delay);
    }
  };
};

export function isValidWalletAddress(
  address: string,
  type: "phantom" | "metamask",
): boolean {
  if (typeof address !== "string") return false;
  const cleaned = address.trim();

  if (type === "phantom") {
    const base58Regex = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
    return base58Regex.test(cleaned);
  }

  if (type === "metamask" || type === "ethereum") {
    const ethRegex = /^0x[a-fA-F0-9]{40}$/;
    return ethRegex.test(cleaned);
  }

  return false;
}
export const truncateAddress = (address: string, start = 6, end = 4) => {
  if (!address) return "";
  return `${address.slice(0, start)}...${address.slice(-end)}`;
};
export const formatNumber = (number: number): string => {
  if (number <= 9999) return number.toString();
  return number?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export const formatCompactNumber = (number: number): string => {
  if (number < 1000) {
    return Math.floor(number).toString();
  } else if (number < 1000000) {
    return (number / 1000).toFixed(2).replace(/\.0$/, "") + "K";
  } else if (number < 1000000000) {
    return (number / 1000000).toFixed(2).replace(/\.0$/, "") + "M";
  } else {
    return (number / 1000000000).toFixed(2).replace(/\.0$/, "") + "B";
  }
};

export const formatCompactUser = (number: number): string => {
  if (number < 1000) {
    return number.toString();
  } else if (number < 1000000) {
    return (number / 1000).toFixed(2).replace(/\.0$/, "") + "K";
  } else if (number < 1000000000) {
    return (number / 1000000).toFixed(2).replace(/\.0$/, "") + "M";
  } else {
    return (number / 1000000000).toFixed(2).replace(/\.0$/, "") + "B";
  }
};

export const getRandomInt = (min: number, max: number) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

export const getSearchParamFromURL = (url: string, param: string) => {
  const include = url.includes(param);

  if (!include) return null;

  // Phân tích chuỗi query string thành mảng các phần tử, sau dấu ?, & và =
  const params = url.split(/([&,?,=])/);
  
  // Tìm chỉ số của tham số trong mảng
  const index = params.indexOf(param);

  // Lấy giá trị của tham số
  const value = params[index + 2]; // Giá trị thường nằm sau dấu '='
  
  return value;
};
export const extractLinks = (text: string) => {
  const urlRegex = /\b((https?:\/\/)?(www\.)?[\w\-]+\.[\w\-]+[^\s]*)\b/g;
  const parts: { text: string; isLink: boolean }[] = [];
  let lastIndex = 0;
  let match;

  while ((match = urlRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ text: text.slice(lastIndex, match.index), isLink: false });
    }

    const matchedText = match[0];
    const isHttpLink = matchedText.startsWith('http://') || matchedText.startsWith('https://');

    parts.push({ text: matchedText, isLink: isHttpLink });
    lastIndex = match.index + matchedText.length;
  }

  if (lastIndex < text.length) {
    parts.push({ text: text.slice(lastIndex), isLink: false });
  }

  return parts;
};
export const sortMessages = (messages: any[]) =>
  [...messages]
    .filter(msg => msg?.createdAt)
    .sort(
      (a, b) =>
        new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime(),
    );

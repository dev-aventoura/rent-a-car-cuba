export const resizeImage = async (
    url,
    options = {
        maxWidth: 1024,
        maxHeight: 768,
        contentType: "image/jpeg",
        quality: 0.7
    }
) => {
    const calculateSize = (img) => {
        let w = img.width,
            h = img.height;
        if (w > h) {
            if (w > options.maxWidth) {
                h = Math.round((h * options.maxWidth) / w);
                w = options.maxWidth;
            }
        } else {
            if (h > options.maxHeight) {
                w = Math.round((w * options.maxHeight) / h);
                h = options.maxHeight;
            }
        }
        return [w, h];
    };

    return new Promise((resolve) => {
        const img = new Image();
        img.src = url;
        img.onerror = function () {
            URL.revokeObjectURL(this.src);
        };
        img.onload = function () {
            URL.revokeObjectURL(this.src);
            const [newWidth, newHeight] = calculateSize(
                img,
                options.maxWidth,
                options.maxHeight
            );
            const canvas = document.createElement("canvas");
            canvas.width = newWidth;
            canvas.height = newHeight;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, newWidth, newHeight);

            const resultUrl = canvas.toDataURL(options.contentType, options.quality),
                result = {
                    url: resultUrl,
                    contentType: resultUrl.match(/^data\:([^\;]+)\;base64,/im)[1] || "",
                    b64: resultUrl.replace(/^data\:([^\;]+)\;base64,/gim, "")
                };

            canvas.toBlob(
                (blob) => {
                    result.size = blob.size;
                    resolve(result);
                },
                options.contentType,
                options.quality
            );
        };
    });
};

export const dataURLtoFile = (dataurl, filename) => {
    var arr = dataurl.split(','),
        mime = arr[0].match(/:(.*?);/)[1],
        bstr = atob(arr[arr.length - 1]),
        n = bstr.length,
        u8arr = new Uint8Array(n);
    while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
}

export const urltoFile = async (url, filename, mimeType) => {
    if (url.startsWith('data:')) {
        var arr = url.split(','),
            mime = arr[0].match(/:(.*?);/)[1],
            bstr = atob(arr[arr.length - 1]),
            n = bstr.length,
            u8arr = new Uint8Array(n);
        while (n--) {
            u8arr[n] = bstr.charCodeAt(n);
        }
        var file = new File([u8arr], filename, { type: mime || mimeType });
        return Promise.resolve(file);
    }
    return fetch(url)
        .then(res => res.arrayBuffer())
        .then(buf => new File([buf], filename, { type: mimeType }));
}

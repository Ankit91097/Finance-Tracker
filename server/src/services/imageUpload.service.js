const ImageKit = require("@imagekit/nodejs");
const config = require("../config/config");

const imagekit = new ImageKit({
  publicKey: config.PUBLIC_KEY,
  privateKey: config.PRIVATE_KEY,
  urlEndpoint: config.URL_END_POINT,
});

async function uploadImage(file, filename) {
  const response = await imagekit.files.upload({
    file: file.toString("base64"),
    fileName: filename,
  });

  return response;
}

async function deleteImage(fileId) {
  const response = await imagekit.files.delete(fileId);

  return response;
}

module.exports = { uploadImage, deleteImage };
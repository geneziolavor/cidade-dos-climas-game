const https = require('https');
const fs = require('fs');

const url = 'https://raw.githubusercontent.com/ansimuz/sunny-land/master/assets/environment/props/cherry.png'; // test
const charUrl = 'https://raw.githubusercontent.com/yannickl/kenney-assets/master/Characters/Adventurer/adventurer_tilesheet.png'; // also test

const download = (url, dest) => {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https.get(url, (response) => {
      response.pipe(file);
      file.on('finish', () => {
        file.close(resolve);
      });
    }).on('error', (err) => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
};

async function main() {
  try {
    console.log("Downloading character...");
    // Just downloading the Sunny Land player sprite
    await download('https://raw.githubusercontent.com/ansimuz/sunny-land/master/assets/sprites/player/idle/player-idle-1.png', 'C:/Users/genez/jogojavascritp/public/assets/fox_idle.png');
    console.log("Done!");
  } catch (err) {
    console.error(err);
  }
}

main();

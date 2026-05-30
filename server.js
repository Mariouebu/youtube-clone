const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// 動画を保存するフォルダがなければ自動作成
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// データの簡易保存用（本来はデータベースを使います）
let videoList = [];

// Multerの設定（アップロードされた動画を 'uploads' フォルダに保存）
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        // ファイル名が重複しないようにタイムスタンプを付与
        cb(null, Date.now() + '-' + file.originalname);
    }
});
const upload = multer({ storage: storage });

// 静的ファイルの提供（HTMLやアップロードされた動画にアクセスできるようにする）
app.use(express.static('public'));
app.use('/videos', express.static('uploads'));
app.use(express.json());

// API ①: 動画の一覧を取得する
app.get('/api/videos', (req, res) => {
    res.json(videoList);
});

// API ②: 動画をアップロードする
app.post('/api/upload', upload.single('videoFile'), (req, res) => {
    if (!req.file) {
        return res.status(400).send('動画ファイルのアップロードに失敗しました。');
    }

    const newVideo = {
        id: Date.now(),
        title: req.body.title || '無題の動画',
        filename: req.file.filename
    };

    videoList.push(newVideo);
    res.redirect('/'); // アップロード完了後にトップページへ戻る
});

// サーバーの起動
app.listen(PORT, () => {
    console.log(`サーバーが起動しました: http://localhost:${PORT}`);
});# youtube-clone
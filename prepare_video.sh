# The source video file
SOURCE="GydeVoice.mp4"
# The directory for all output files
OUTPUT_DIR="output"

# Create the output directory if it doesn't exist
mkdir -p $OUTPUT_DIR

# --- 1. Create multiple bitrate versions (same as before) ---

# Low quality: 480p
ffmpeg -i $SOURCE -vf "scale=854:480" -c:a aac -ar 48000 -b:a 128k -c:v libx264 -profile:v main -crf 20 -g 48 -keyint_min 48 -sc_threshold 0 -b:v 800k -maxrate 856k -bufsize 1200k -hls_time 4 $OUTPUT_DIR/video_480p.mp4

# Medium quality: 720p
ffmpeg -i $SOURCE -vf "scale=1280:720" -c:a aac -ar 48000 -b:a 128k -c:v libx264 -profile:v main -crf 20 -g 48 -keyint_min 48 -sc_threshold 0 -b:v 1500k -maxrate 1605k -bufsize 2250k -hls_time 4 $OUTPUT_DIR/video_720p.mp4

# High quality: 1080p
ffmpeg -i $SOURCE -vf "scale=1920:1080" -c:a aac -ar 48000 -b:a 192k -c:v libx264 -profile:v main -crf 20 -g 48 -keyint_min 48 -sc_threshold 0 -b:v 3000k -maxrate 3210k -bufsize 4500k -hls_time 4 $OUTPUT_DIR/video_1080p.mp4

# --- 2. Create the DASH manifest with separated audio (THE FIX) ---
# This command now points to the files in the output directory
MP4Box -dash 4000 -frag 4000 -rap -profile dashavc264:live $OUTPUT_DIR/video_480p.mp4#video $OUTPUT_DIR/video_720p.mp4#video $OUTPUT_DIR/video_1080p.mp4#video $OUTPUT_DIR/video_480p.mp4#audio -out $OUTPUT_DIR/manifest.mpd

# Video compression

Every video added to the site is re-encoded with this recipe before it goes into `public/videos/`. Phone footage is usually 4K at 60 fps and 100+ Mbps, which is far more than a web page can use.

The recipe was chosen by comparing encodes against the original. A 46-second 4K60 phone clip (662 MB, 120 Mbps HEVC) came out at 20.4 MB (3.7 Mbps) with barely any visible loss.

## The standard

| Setting     | Value                                                                                          |
| ----------- | ---------------------------------------------------------------------------------------------- |
| Resolution  | Short side 1080 px, aspect ratio kept (portrait 1080×1920, landscape 1920×1080). Never upscale |
| Frame rate  | 30 fps. A source already at 30 fps or lower keeps its rate                                     |
| Video codec | H.264 (`libx264`), `-preset slow`, `-crf 21`, `yuv420p`                                        |
| Audio       | AAC 128 kbps                                                                                   |
| Container   | MP4 with `+faststart`, so playback starts before the whole file downloads                      |

## Steps

1. Inspect the source. Check `rotation` in particular: phones store portrait video as landscape with a rotation flag, and ffmpeg applies that flag automatically.

   ```bash
   ffprobe -v error -show_entries format=duration,size,bit_rate:stream=codec_name,width,height,r_frame_rate:stream_side_data=rotation -of default=nw=1 <source>
   ```

2. Encode. The scale expression sets the short side to 1080, whatever the orientation, and keeps a smaller source at its own size. Leave out `fps=30,` when the source is 30 fps or lower.

   ```bash
   ffmpeg -i <source> -vf "scale='if(gt(iw,ih),-2,min(1080,iw))':'if(gt(iw,ih),min(1080,ih),-2)',fps=30" -c:v libx264 -preset slow -crf 21 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart public/videos/<name>.mp4
   ```

3. Make the poster from the encoded file. Pick a frame (`-ss` in seconds) that represents the clip.

   ```bash
   ffmpeg -ss 1 -i public/videos/<name>.mp4 -frames:v 1 -q:v 5 public/videos/<name>.jpg
   ```

4. Verify the output and note its width and height. The video entry in `src/data/site.ts` takes these as `width` and `height`.

   ```bash
   ffprobe -v error -show_entries format=duration,bit_rate:stream=codec_name,width,height,r_frame_rate -of csv=p=0 public/videos/<name>.mp4
   ```

## Expected results

A fast-moving dance clip lands at about 3–4 Mbps, or roughly 25 MB per minute. Clips with little motion come out smaller. A result well above 5 Mbps means the source is unusually noisy (low light, for example). Look at the clip before accepting it.

If a clip shows blocky patches or smeared detail during fast movement, re-encode it at `-crf 19`. Don't change the other settings.

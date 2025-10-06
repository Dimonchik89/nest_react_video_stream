import { Controller, Get, Post, Body, Patch, Param, Delete, Res, Header, Headers, HttpStatus } from '@nestjs/common';
import { VideoService } from './video.service';
import { CreateVideoDto } from './dto/create-video.dto';
import { UpdateVideoDto } from './dto/update-video.dto';
import path, { join } from 'path';
import { statSync, createReadStream } from 'fs';
import { Response } from 'express';

@Controller('video')
export class VideoController {
  constructor(private readonly videoService: VideoService) {}

  @Post()
  create(@Body() createVideoDto: CreateVideoDto) {
    return this.videoService.create(createVideoDto);
  }

  @Get()
  findAll() {
    return this.videoService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.videoService.findOne(+id);
  }

  @Get("stream/:id")
  @Header("Accept-Ranges", "bytes")
  @Header("Content-Type", "video/mp4")
  async getStreamVideo(@Param("id") id: string, @Headers() headers, @Res() res: Response) {
    const videoPath = join(__dirname, "../../uploads", `${id}.mp4`);
    const { size } = statSync(videoPath);
    const videoRange = headers.range;

    if(videoRange) {
      const parts = videoRange.replace(/bytes=/, '').split("-");
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : size - 1;
      const chunksize = (end - start) + 1;
      const readStreamfile = createReadStream(videoPath, { start, end, highWaterMark: 60});

      const head = {
        "Content-Range": `bytes ${start} - ${end}/${size}`,
        "Content-Length": chunksize
      }

      res.writeHead(HttpStatus.PARTIAL_CONTENT, head);
      readStreamfile.pipe(res);
    } else {
      const head = {
        "Content-Length": size
      }

      res.writeHead(HttpStatus.OK, head);
      createReadStream(videoPath).pipe(res);
    }

    
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateVideoDto: UpdateVideoDto) {
    return this.videoService.update(+id, updateVideoDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.videoService.remove(+id);
  }
}

package com.grampanchayat.cms.controller;

import com.grampanchayat.cms.exception.ForbiddenException;
import com.grampanchayat.cms.security.AuthenticatedUser;
import com.grampanchayat.cms.service.ComplaintService;
import com.grampanchayat.cms.service.FileStorageService;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.MediaTypeFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/files")
public class FileController {

    private final FileStorageService fileStorageService;
    private final ComplaintService complaintService;

    public FileController(FileStorageService fileStorageService, ComplaintService complaintService) {
        this.fileStorageService = fileStorageService;
        this.complaintService = complaintService;
    }

    @GetMapping("/{filename:.+}")
    public ResponseEntity<Resource> serveFile(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable String filename) {
        if (!complaintService.canUserAccessPhoto(user.getId(), user.getRole(), user.getPanchayatId(), filename)) {
            throw new ForbiddenException("You do not have permission to view this photograph.");
        }
        Resource resource = fileStorageService.loadAsResource(filename);
        MediaType mediaType = MediaTypeFactory.getMediaType(resource).orElse(MediaType.APPLICATION_OCTET_STREAM);
        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CACHE_CONTROL, "private, max-age=3600")
                .body(resource);
    }
}

package com.biliweekly.controller;

import com.biliweekly.entity.UserFavorite;
import org.springframework.web.bind.annotation.*;
import com.biliweekly.entity.UserMark;
import com.biliweekly.repository.UserMarkRepository;
import com.biliweekly.dto.ApiResponse;
import java.util.List;

@RestController
@RequestMapping("/api/user")
public class UserMarkController {

    private final UserMarkRepository userMarkRepo;

    public UserMarkController(UserMarkRepository userMarkRepo) {
        this.userMarkRepo = userMarkRepo;
    }

    @GetMapping("/marks")
    public List<UserMark> getAllMarks() {
        return userMarkRepo.findAll();
    }

    @GetMapping("/marks/{videoId}")
    public UserMark getMarkByVideo(@PathVariable Long videoId) {
        return userMarkRepo.findByVideoId(videoId)
            .orElse(null);
    }

    @PostMapping("/favorites/{userId}/{videoId}")
    public ApiResponse addToFavorite(
            @PathVariable Integer userId,
            @PathVariable Long videoId) {
        
        UserFavorite favorite = new UserFavorite();
        favorite.userId = userId;
        favorite.videoId = videoId;
        // userFavoriteRepo.save(favorite);
        
        return new ApiResponse("success", "已添加到收藏");
    }
}

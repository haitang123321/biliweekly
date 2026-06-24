package com.biliweekly.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import com.biliweekly.entity.Weekly;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface WeeklyRepository extends JpaRepository<Weekly, Long> {
    Page<Weekly> findAll(Pageable pageable);
    Optional<Weekly> findByNumber(Integer number);

    @Query("select max(w.number) from Weekly w")
    Optional<Integer> findMaxNumber();
}

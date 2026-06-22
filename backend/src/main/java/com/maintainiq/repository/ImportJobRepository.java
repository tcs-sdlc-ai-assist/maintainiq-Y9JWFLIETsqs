package com.maintainiq.repository;

import com.maintainiq.model.ImportJob;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ImportJobRepository extends JpaRepository<ImportJob, String> {

    List<ImportJob> findByUserId(Long userId);
}

package com.maintainiq.repository;

import com.maintainiq.model.ReportExport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReportExportRepository extends JpaRepository<ReportExport, Long> {

    List<ReportExport> findByRequestedByOrderByRequestedAtDesc(Long requestedBy);
}

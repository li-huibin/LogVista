package com.lhb.logvista.mapper;

import com.lhb.logvista.entity.LogArchive;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Mapper
public interface LogArchiveMapper {
    void insert(LogArchive archive);

    void update(LogArchive archive);

    LogArchive selectById(Long id);

    LogArchive selectByArchiveDate(LocalDate archiveDate);

    List<LogArchive> selectAll();

    List<LogArchive> selectByDateRange(
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    Integer countByStatus(@Param("status") String status);

    void deleteById(Long id);

    void deleteByDateBefore(@Param("date") LocalDate date);

    Long getTotalArchiveSize();

    Integer getTotalArchiveCount();

    Integer getRecordCountByDateRange(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate
    );

    LogArchive selectByFileName(@Param("fileName") String fileName);

    List<LogArchive> selectByFileNames(@Param("fileNames") List<String> fileNames);
}
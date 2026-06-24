package com.biliweekly.entity;

import jakarta.persistence.*;
import java.util.Date;

@Entity
@Table(name = "weekly")
public class Weekly {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(name = "number", nullable = false)
    public Integer number;

    public String subject;

    public String name;

    public String label;


    @Column(name = "publish_date")
    @Temporal(TemporalType.DATE)
    public Date publishDate;



    public Long getId() {
        return id;
    }

    public Integer getNumber() {
        return number;
    }

    public String getSubject() {
        return subject;
    }

    public Date getPublishDate() {
        return publishDate;
    }

    public String getName() {
        return name;
    }

}
